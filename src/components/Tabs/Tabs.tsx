import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '../Icon';

export type TabsVariant = 'default' | 'line';
export const tabsVariants: TabsVariant[] = ['default', 'line'];

interface TabsContextValue {
  value: string | undefined;
  select: (value: string) => void;
  idFor: (kind: 'tab' | 'panel', value: string) => string;
  variant: TabsVariant;
}
const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(part: string) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`${part} must be inside <Tabs>`);
  return ctx;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Controlled: `value` of the selected tab. */
  value?: string;
  /** Uncontrolled: `value` of the tab selected at first. */
  defaultValue?: string;
  /** Called with the `value` of the tab the user selects. */
  onValueChange?: (value: string) => void;
  /** Tab bar look. `default`: segmented pill bar filling the width, for containers. `line`: underline bar, for pages. One size each. */
  variant?: TabsVariant;
}

/** Root: holds the selected tab and the variant. Contains one `TabsList` and a `TabsContent` per tab, `gap-xxl` apart. */
export function Tabs({ variant = 'default', value: valueProp, defaultValue, onValueChange, className, children, ...rest }: TabsProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const base = useId();
  const select = useCallback(
    (next: string) => {
      if (valueProp === undefined) setInner(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );
  const idFor = useCallback(
    (kind: 'tab' | 'panel', v: string) => `${base}-${kind}-${v.replace(/[^\w-]/g, '_')}`,
    [base],
  );
  return (
    <TabsContext.Provider value={{ value, select, idFor, variant }}>
      <div {...rest} className={clsx('flex min-w-0 flex-col gap-xxl', className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/** Shows the left and right shades only while tabs are hidden past that edge. */
function useScrollShades() {
  const ref = useRef<HTMLDivElement>(null);
  const [shades, setShades] = useState({ left: false, right: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setShades((s) => (s.left === left && s.right === right ? s : { left, right }));
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [update]);
  return { ref, shades, update };
}

/** Shade over one edge of the tab bar: the bar's background fading to transparent, `height1-5` (24px) wide. */
function Shade({ edge, show, variant }: { edge: 'left' | 'right'; show: boolean; variant: TabsVariant }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'pointer-events-none absolute top-0 z-10 w-height1-5 to-transparent transition-opacity',
        // line: stops above the 1px base line, so the line runs to the edge
        variant === 'default' ? 'bottom-0 from-surface-muted' : 'bottom-px from-surface',
        edge === 'left' ? 'left-0 bg-linear-to-r' : 'right-0 bg-linear-to-l',
        variant === 'default' && (edge === 'left' ? 'rounded-l-lg' : 'rounded-r-lg'),
        show ? 'opacity-100' : 'opacity-0',
      )}
    />
  );
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the tab bar, when no visible heading names it. */
  'aria-label'?: string;
}

const lists: Record<TabsVariant, { outer: string; scroller: string }> = {
  default: {
    outer: 'flex w-full rounded-lg bg-surface-muted',
    scroller: 'h-height2 gap-xs p-s',
  },
  line: {
    outer: 'flex w-full',
    scroller: 'h-height3 gap-xs',
  },
};

/**
 * The tab bar. Scrolls horizontally inside itself when the tabs don't fit (no scrollbar; shades show
 * the hidden side). Arrow keys, Home and End move between tabs.
 */
export function TabsList({ className, children, ...rest }: TabsListProps) {
  const { variant } = useTabs('TabsList');
  const { ref, shades, update } = useScrollShades();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
    );
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next =
      e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length]
      : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length]
      : e.key === 'Home' ? tabs[0]
      : e.key === 'End' ? tabs[tabs.length - 1]
      : undefined;
    if (!next) return;
    e.preventDefault();
    next.focus();
    next.click();
  };

  return (
    <>
      <div className={clsx('relative min-w-0', lists[variant].outer, className)}>
        {/* line variant: 1px `line` base under the whole bar; the selected tab's 2px `line-selected` underline covers it */}
        {variant === 'line' && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 border-b border-line" />
        )}
        <div
          ref={ref}
          role="tablist"
          aria-orientation="horizontal"
          onScroll={update}
          onKeyDown={onKeyDown}
          {...rest}
          className={clsx('relative flex min-w-0 flex-1 items-stretch overflow-x-auto scrollbar-none', lists[variant].scroller)}
        >
          {children}
        </div>
        <Shade edge="left" show={shades.left} variant={variant} />
        <Shade edge="right" show={shades.right} variant={variant} />
      </div>
    </>
  );
}

interface TabsTriggerBase extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'children'> {
  /** Identifies the tab; matches a `TabsContent` `value`. */
  value: string;
  /** Icon before the label (16px), by name from the Icons tab. Regular icons only. */
  icon?: IconName;
}
/** Text tab, optionally with an icon: `children` is the Title Case label. */
interface TabsTriggerWithText extends TabsTriggerBase {
  children: ReactNode;
  label?: string;
}
/** Icon-only tab: `icon` and `label` (accessible name, also the native tooltip) are required. */
interface TabsTriggerIconOnly extends TabsTriggerBase {
  children?: undefined;
  icon: IconName;
  label: string;
}
export type TabsTriggerProps = TabsTriggerWithText | TabsTriggerIconOnly;

const triggers: Record<TabsVariant, { base: string; text: string; iconOnly: string; on: string; off: string }> = {
  default: {
    // tabs share the full width equally; past that the bar scrolls
    base: 'flex-1 justify-center rounded-md',
    text: 'px-xl',
    iconOnly: 'px-l',
    on: 'bg-surface text-on-surface shadow-xs',
    off: 'text-on-surface-muted hover:text-on-surface',
  },
  line: {
    base: 'border-b-2',
    text: 'px-xl',
    iconOnly: 'px-l',
    on: 'border-line-selected text-on-surface',
    off: 'border-transparent text-on-surface-muted hover:border-line-strong hover:text-on-surface',
  },
};

/** One tab in the bar: text, icon + text, or icon only. */
export function TabsTrigger({ value, icon, label, disabled, className, children, onClick, ...rest }: TabsTriggerProps) {
  const { value: selectedValue, select, idFor, variant } = useTabs('TabsTrigger');
  const selected = selectedValue === value;
  const iconOnly = children === undefined || children === null;
  const ref = useRef<HTMLButtonElement>(null);
  const t = triggers[variant];

  // Keep the selected tab inside the visible part of a scrolling bar, without scrolling the page.
  useLayoutEffect(() => {
    const el = ref.current;
    const scroller = el?.parentElement;
    if (!selected || !el || !scroller) return;
    const start = el.offsetLeft - scroller.offsetLeft;
    const end = start + el.offsetWidth;
    if (start < scroller.scrollLeft) scroller.scrollLeft = start;
    else if (end > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = end - scroller.clientWidth;
  }, [selected]);

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={idFor('tab', value)}
      aria-selected={selected}
      aria-controls={idFor('panel', value)}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) select(value);
      }}
      {...rest}
      className={clsx(
        'relative inline-flex shrink-0 items-center gap-s whitespace-nowrap text-body-m font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-accent',
        'disabled:cursor-not-allowed disabled:text-on-surface-disabled',
        t.base,
        iconOnly ? t.iconOnly : t.text,
        selected ? t.on : t.off,
        variant === 'line' && 'disabled:hover:border-transparent',
        className,
      )}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /** The `value` of the tab this panel belongs to. Shown only while that tab is selected. */
  value: string;
}

/** The panel of one tab. */
export function TabsContent({ value, className, children, ...rest }: TabsContentProps) {
  const { value: selectedValue, idFor } = useTabs('TabsContent');
  if (selectedValue !== value) return null;
  return (
    <div
      role="tabpanel"
      id={idFor('panel', value)}
      aria-labelledby={idFor('tab', value)}
      tabIndex={0}
      {...rest}
      className={clsx(
        'min-w-0 text-body-m text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent',
        className,
      )}
    >
      {children}
    </div>
  );
}
