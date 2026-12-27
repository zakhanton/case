import {
  createContext,
  useCallback,
  useContext,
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
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';

export type TabsVariant = 'default' | 'line';
export const tabsVariants: TabsVariant[] = ['default', 'line'];

interface TabsContextValue {
  value: string | undefined;
  select: (value: string) => void;
  deselectable: boolean;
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
  /** Called with the `value` of the tab the user selects, or `''` when they unselect it (`deselectable`). */
  onValueChange?: (value: string) => void;
  /** A click on the selected tab unselects it. For shortcuts to records (pinned formulas), not for views of a page. `''` is no tab. */
  deselectable?: boolean;
  /** Tab bar look. `default`: segmented pill bar filling the width, for containers. `line`: underline bar, for pages. One size each. */
  variant?: TabsVariant;
}

/** Root: holds the selected tab and the variant. Contains one `TabsList` and a `TabsContent` per tab, `gap-xxl` apart. */
export function Tabs({ variant = 'default', value: valueProp, defaultValue, onValueChange, deselectable = false, className, children, ...rest }: TabsProps) {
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
    <TabsContext.Provider value={{ value, select, deselectable, idFor, variant }}>
      <div {...rest} className={clsx('flex min-w-0 flex-col gap-xxl', className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/** Shade color per variant: the bar's background. `line` stops above the 1px base line, so the line runs to the edge. */
const shadeLooks: Record<TabsVariant, Record<'left' | 'right', string>> = {
  default: { left: 'from-surface-muted rounded-l-lg', right: 'from-surface-muted rounded-r-lg' },
  line: { left: 'from-surface mb-px', right: 'from-surface mb-px' },
};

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
  const { ref, shades, update } = useScrollShades('x');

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
    // The only tab: a click would unselect it.
    if (next !== tabs[i]) next.click();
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
        <ScrollShade edge="left" show={shades.start} className={shadeLooks[variant].left} />
        <ScrollShade edge="right" show={shades.end} className={shadeLooks[variant].right} />
      </div>
    </>
  );
}

interface TabsTriggerBase extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'children'> {
  /** Identifies the tab; matches a `TabsContent` `value`. */
  value: string;
  /** Icon before the label (16px), by name from the Icons tab. Regular icons only. */
  icon?: IconName;
  /**
   * One size `s` icon button at the right end of the tab, for the record it stands for (Close, `close-round`), its icon in the color of the tab's own icon. A button of its
   * own next to the tab: a click on it does not select the tab.
   */
  trailing?: ReactNode;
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
export function TabsTrigger({ value, icon, trailing, label, disabled, className, children, onClick, ...rest }: TabsTriggerProps) {
  const { value: selectedValue, select, deselectable, idFor, variant } = useTabs('TabsTrigger');
  const selected = selectedValue === value;
  const iconOnly = children === undefined || children === null;
  const ref = useRef<HTMLButtonElement>(null);
  const t = triggers[variant];

  // Keep the selected tab inside the visible part of a scrolling bar, without scrolling the page.
  useLayoutEffect(() => {
    const el = ref.current;
    const scroller = el?.closest('[role="tablist"]');
    if (!selected || !el || !scroller) return;
    const start = el.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
    const end = start + el.offsetWidth;
    if (start < scroller.scrollLeft) scroller.scrollLeft = start;
    else if (end > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = end - scroller.clientWidth;
  }, [selected]);

  const tab = (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={idFor('tab', value)}
      aria-selected={selected}
      aria-controls={idFor('panel', value)}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      // Nothing selected: every tab takes focus, so the keyboard still reaches the bar.
      tabIndex={selected || !selectedValue ? 0 : -1}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) select(selected && deselectable ? '' : value);
      }}
      {...rest}
      className={clsx(
        'relative inline-flex shrink-0 items-center gap-s whitespace-nowrap text-body-m font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-accent',
        'disabled:cursor-not-allowed disabled:text-on-surface-disabled',
        t.base,
        iconOnly ? t.iconOnly : t.text,
        // Room for the trailing button, `right-l` from the edge.
        trailing && 'pr-9',
        selected ? t.on : t.off,
        variant === 'line' && 'disabled:hover:border-transparent',
        className,
      )}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
  if (!trailing) return tab;
  return (
    <div role="presentation" className={clsx('group/tab relative flex shrink-0 items-stretch', variant === 'default' && 'flex-1')}>
      {tab}
      <span
        className={clsx(
          'absolute inset-y-0 right-l flex items-center',
          // The color of the tab's own icon, instead of the button's.
          selected ? '[&_svg]:text-on-surface' : '[&_svg]:text-on-surface-muted group-hover/tab:[&_svg]:text-on-surface',
        )}
      >
        {trailing}
      </span>
    </div>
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
