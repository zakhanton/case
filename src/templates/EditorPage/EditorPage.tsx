import { useLayoutEffect, useRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import clsx from 'clsx';
import type { FloatingFooterProps } from '../../components/Footer';
import { PageHeader } from '../../components/Header';
import { Item, ItemContent, ItemGroup, ItemMedia } from '../../components/Item';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
import { Tabs, TabsContent, TabsList } from '../../components/Tabs';
import { Widget, WidgetBody } from '../../components/Widget';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { useNarrowerThan } from '../../lib/shellLayout';
import { AppShell, type AppShellProps } from '../AppShell';

export interface EditorFieldsProps extends HTMLAttributes<HTMLDivElement> {
  /** `EditorField`s and `EditorValue`s, in reading order. */
  children: ReactNode;
}

/** The settings of a record, in a `WidgetBody`: two fields to a line while each keeps `width15` (240px), else one. */
export function EditorFields({ className, children, ...rest }: EditorFieldsProps) {
  return (
    <div {...rest} data-slot="editor-fields" className={clsx('flex flex-wrap gap-xxl', className)}>
      {children}
    </div>
  );
}

/** At least two fifths of the line: two fields share it, a third starts the next one. */
const fieldWidth = (full: boolean) => clsx('min-w-width15 grow', full ? 'basis-full' : 'basis-2/5');

export interface EditorFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Takes the whole line: a `TextArea`. */
  full?: boolean;
  /** One labeled control: `Input`, `SelectInput`, `TextArea`. */
  children: ReactNode;
}

/** One setting people can change, in `EditorFields`. */
export function EditorField({ full = false, className, children, ...rest }: EditorFieldProps) {
  return (
    <div {...rest} data-slot="editor-field" className={clsx(fieldWidth(full), className)}>
      {children}
    </div>
  );
}

export interface EditorValueProps extends HTMLAttributes<HTMLDListElement> {
  /** Name of the setting, sentence case, as the label of its input would be. */
  label: string;
  /** What the value means, sentence case: how a strategy works out its number. */
  description?: ReactNode;
  /** Takes the whole line. */
  full?: boolean;
  /** The value: text, or static `Badge`s. */
  children: ReactNode;
}

/**
 * One setting people can read but not change, in `EditorFields`: the label over the value as plain text, in the place
 * its input would have. Not a disabled input: nothing they do turns it on.
 */
export function EditorValue({ label, description, full = false, className, children, ...rest }: EditorValueProps) {
  return (
    <dl {...rest} data-slot="editor-value" className={clsx('flex flex-col gap-s', fieldWidth(full), className)}>
      <dt className="text-body-s font-medium text-on-surface-muted">{label}</dt>
      <dd className="text-body-m break-words text-on-surface">{children}</dd>
      {description && <dd className="text-body-s text-on-surface-muted">{description}</dd>}
    </dl>
  );
}

/** The list's loading shape: `double` items with an icon tile and two lines. */
export function EditorListSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <ItemGroup variant="double">
      {Array.from({ length: rows }, (_, i) => (
        <Item key={i}>
          <ItemMedia>
            <Skeleton className="size-height2 rounded-sm" />
          </ItemMedia>
          <ItemContent>
            <SkeletonText className={i % 3 === 0 ? 'w-1/2' : 'w-2/3'} />
            <SkeletonText textStyle="body-s" className={i % 2 === 0 ? 'w-3/4' : 'w-1/2'} />
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** The record's loading shape: a card of fields and a card with one large block, in real `Widget` frames. */
export function EditorRecordSkeleton() {
  return (
    <>
      <Widget>
        <div className="flex h-height3 items-center px-xxl">
          <SkeletonText textStyle="h5" className="w-1/4" />
        </div>
        <WidgetBody>
          <EditorFields>
            {[false, false, true, false, false].map((full, i) => (
              <EditorField key={i} full={full} className="flex flex-col gap-s">
                <SkeletonText textStyle="body-s" className="w-1/4" />
                <Skeleton className={full ? 'h-18' : 'h-height2'} />
              </EditorField>
            ))}
          </EditorFields>
        </WidgetBody>
      </Widget>
      <Widget>
        <div className="flex h-height3 items-center px-xxl">
          <SkeletonText textStyle="h5" className="w-1/4" />
        </div>
        <WidgetBody>
          <Skeleton className="h-48 w-full" />
        </WidgetBody>
      </Widget>
    </>
  );
}

/** Scrolls the list, never the page around it, until the open record's item is in view. `false`: it isn't there. */
function showOpenItem(box: HTMLDivElement | null) {
  const item = box?.querySelector<HTMLElement>('[aria-current="true"]');
  if (!box || !item || !box.clientHeight) return false;
  const frame = box.getBoundingClientRect();
  const row = item.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(box).paddingTop) || 0;
  if (row.top < frame.top + pad) box.scrollTop -= frame.top + pad - row.top;
  else if (row.bottom > frame.bottom - pad) box.scrollTop += row.bottom - frame.bottom + pad;
  return true;
}

/**
 * Keeps the open record's item in view when another record opens from outside the list (a link in the record, a new
 * record). Another tab starts at the top, or at the open record's item.
 */
function useOpenItemInView(scroller: { current: HTMLDivElement | null }, recordId: string, tab?: string) {
  const last = useRef<string | null>(null);
  const lastTab = useRef(tab);
  useLayoutEffect(() => {
    if (lastTab.current === tab) return;
    lastTab.current = tab;
    if (scroller.current) scroller.current.scrollTop = 0;
    showOpenItem(scroller.current);
  }, [scroller, tab]);
  // Runs after every render: the item may show up later than the record (a cleared search, the list behind an open
  // record on a narrow screen).
  useLayoutEffect(() => {
    if (last.current !== recordId && showOpenItem(scroller.current)) last.current = recordId;
  });
}

export interface EditorPageProps extends Omit<AppShellProps, 'children' | 'skeleton' | 'loading'> {
  /** The `PageHeader` of the whole list: its name, and the button that adds a record as the `primary` action. */
  header?: ReactNode;
  /**
   * Search over the list: an `Input` with the `search` leading icon. Over the list, it takes the width the filters
   * leave. With `tabs` it covers every tab. Typing starts the list at the top.
   */
  search?: ReactNode;
  /** Filter controls right after the search: a "Filter" outline `Button` (`filter-alt-2`). */
  filters?: ReactNode;
  /**
   * Kinds of records, when the list holds more than one: a text `TabsTrigger` per kind (Formulas, Variables). They
   * form a `default` tab bar at the top of the list's card; it stays while the list scrolls.
   */
  tabs?: ReactNode;
  /** `value` of the selected tab. */
  tab?: string;
  /** Called with the `value` of the tab people select. The open record stays open. */
  onTabChange?: (tab: string) => void;
  /**
   * The records, with `tabs` those of the selected tab: one `ItemGroup` of button `Item`s. While people search, the
   * results of every tab, in a group per tab (`ItemGroupLabel`), the selected tab's first. The open record's item is `selected` with `aria-current`; the
   * list scrolls to it when it opens from somewhere else.
   */
  list?: ReactNode;
  /** Nothing to list (no records, no search results): an `Empty` size `s` in place of the list. */
  listEmpty?: ReactNode;
  /** Name of the list ("Formulas & Variables"): where the back button leads on a narrow screen. */
  listTitle: string;
  /** Id of the open record. When it changes the editor starts at the top, and the list scrolls to its item. */
  recordId: string;
  /** Name of the open record, as people wrote it. */
  title: string;
  /** Size `s` static `Badge`s after the name: what kind of record it is. */
  badges?: ReactNode;
  /** Up to 3 size `m` buttons for the open record, at the right end of its name's row. */
  actions?: ReactNode;
  /** The open record: a `Widget` per subject, top to bottom. The first holds its settings in `EditorFields`. */
  children?: ReactNode;
  /**
   * `Widget`s that inform about the record rather than edit it (where it is used). Under `children`; beside them,
   * `width23` wide, once the editor is at least `lg` (1024px).
   */
  aside?: ReactNode;
  /**
   * Narrow screens (content area under `md`, 768px) show one thing at a time: the list, or with `open` the record,
   * whose name then moves to the page header with a back button. Wider pages show both and ignore it.
   */
  open?: boolean;
  /** Called by the back button on a narrow screen. Set `open` to `false`. */
  onBack?: () => void;
  /**
   * `true`: the list and the record are loading. `'record'`: only the record is, because another one was picked. The
   * header and the toolbar stay.
   */
  loading?: boolean | 'record';
  /**
   * A `FloatingFooter` with the number of unsaved changes, Save and Discard. Over the editor, not the list. While it
   * shows (`count` above 0) `height5` stays free under the last card, so it never covers a field.
   */
  footer?: ReactElement<FloatingFooterProps>;
}

/**
 * Page template for a list whose records are edited right next to it (formulas and variables, later widget
 * configurations and report templates): an `AppShell` with the list on the left, under its search and filters, and
 * the open record on the right. The two scroll on their own, so people go through the records without losing their
 * place.
 *
 * Narrow (content area under `md`, 768px) the list takes the page; an open record replaces it, with its name and a
 * back button in the page header.
 */
export function EditorPage({
  header,
  search,
  filters,
  tabs,
  tab,
  onTabChange,
  list,
  listEmpty,
  listTitle,
  recordId,
  title,
  badges,
  actions,
  children,
  aside,
  open = false,
  onBack,
  loading = false,
  footer,
  ...shell
}: EditorPageProps) {
  const root = useRef<HTMLDivElement>(null);
  const narrow = useNarrowerThan(root, 'md');
  const listScroll = useScrollShades();
  const recordScroll = useScrollShades();
  useOpenItemInView(listScroll.ref, recordId, tab);
  const showList = !narrow || !open;
  const showRecord = !narrow || open;
  const footerShown = !!footer && footer.props.count > 0;
  const listLoading = loading === true;
  const recordLoading = Boolean(loading);
  const items = listLoading ? <EditorListSkeleton /> : listEmpty || list;
  const listBody = (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div ref={listScroll.ref} onScroll={listScroll.update} className="min-h-0 flex-1 overflow-y-auto p-l">
        {tabs && tab !== undefined ? <TabsContent value={tab}>{items}</TabsContent> : items}
      </div>
      <ScrollShade edge="top" show={listScroll.shades.start} className="from-surface" />
      <ScrollShade edge="bottom" show={listScroll.shades.end} className="from-surface" />
    </div>
  );
  /** New results are read from the first one. */
  const listToTop = () => {
    if (listScroll.ref.current) listScroll.ref.current.scrollTop = 0;
  };

  return (
    <AppShell
      {...shell}
      header={
        narrow && open ? (
          <PageHeader title={title} backTitle={listTitle} onBack={onBack} badges={badges} actions={actions} />
        ) : (
          header
        )
      }
    >
      <div ref={root} data-slot="editor-page" className="flex h-full gap-xxl">
        {/* Hidden rather than removed, so the list keeps its scroll position behind an open record. */}
        <div
          data-slot="editor-page-list"
          className={clsx('min-w-0 flex-col gap-xl', showList ? 'flex' : 'hidden', narrow ? 'flex-1' : 'w-width23 shrink-0')}
        >
          {(search || filters) && (
            <div className="flex shrink-0 items-center gap-l">
              {search && (
                <div className="min-w-0 flex-1" onInput={listToTop}>
                  {search}
                </div>
              )}
              {filters}
            </div>
          )}
          <Widget aria-label={listTitle} aria-busy={listLoading || undefined} className="min-h-0 flex-1">
            {tabs ? (
              <Tabs value={tab} onValueChange={onTabChange} className="min-h-0 flex-1">
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="shrink-0 px-l pt-l">
                    <TabsList aria-label={listTitle}>{tabs}</TabsList>
                  </div>
                  {listBody}
                </div>
              </Tabs>
            ) : (
              listBody
            )}
          </Widget>
        </div>

        {showRecord && (
          <div data-slot="editor-page-record" className="flex min-w-0 flex-1 flex-col gap-xl">
            {/* In line with the list's toolbar; on a narrow screen this row is the page header. */}
            {!narrow && (
              <div className="flex h-height2 shrink-0 items-center gap-l">
                {recordLoading ? (
                  <SkeletonText textStyle="h4" className="w-1/3" />
                ) : (
                  <>
                    <h2 className="truncate text-h4 text-on-surface">{title}</h2>
                    {badges && <div className="flex shrink-0 items-center gap-l">{badges}</div>}
                    {actions && <div className="ml-auto flex shrink-0 items-center gap-l">{actions}</div>}
                  </>
                )}
              </div>
            )}
            <div key={recordId} className="relative flex min-h-0 flex-1 flex-col">
              <div
                ref={recordScroll.ref}
                onScroll={recordScroll.update}
                aria-busy={recordLoading || undefined}
                className="@container min-h-0 flex-1 overflow-y-auto"
              >
                <div className={clsx('flex flex-col gap-xxl cq-lg:flex-row cq-lg:items-start', footerShown && 'pb-height5')}>
                  <div className="flex min-w-0 flex-col gap-xxl cq-lg:flex-1">
                    {recordLoading ? <EditorRecordSkeleton /> : children}
                  </div>
                  {aside && !recordLoading && (
                    <div className="flex min-w-0 flex-col gap-xxl cq-lg:w-width23 cq-lg:shrink-0">{aside}</div>
                  )}
                </div>
              </div>
              <ScrollShade edge="top" show={recordScroll.shades.start} className="from-surface" />
              <ScrollShade edge="bottom" show={recordScroll.shades.end} className="from-surface" />
              {footer}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
