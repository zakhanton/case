import { useLayoutEffect, useRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import clsx from 'clsx';
import type { FloatingFooterProps } from '../../components/Footer';
import { PageHeader } from '../../components/Header';
import { Item, ItemContent, ItemGroup, ItemMedia } from '../../components/Item';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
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

/** The list's loading shape: `double` items with an icon and two lines. */
export function EditorListSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <ItemGroup variant="double">
      {Array.from({ length: rows }, (_, i) => (
        <Item key={i}>
          <ItemMedia>
            <Skeleton className="size-height1 rounded-sm" />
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

/** The loading shape of the record's settings: a card of fields in a real `Widget` frame. */
export function EditorSettingsSkeleton() {
  return (
    <Widget>
      <div className="flex h-height3 items-center px-xxl">
        <SkeletonText textStyle="h5" className="w-1/3" />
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
  );
}

/** The loading shape of the record's main card: one large block in a real `Widget` frame. */
export function EditorRecordSkeleton() {
  return (
    <Widget>
      <div className="flex h-height3 items-center px-xxl">
        <SkeletonText textStyle="h5" className="w-1/4" />
      </div>
      <WidgetBody>
        <Skeleton className="h-48 w-full" />
      </WidgetBody>
    </Widget>
  );
}

/**
 * Keeps the open record's item in view when another record opens from outside the list (a link in the record, a new
 * record). Moves the list only, never the page around it.
 */
function useOpenItemInView(scroller: { current: HTMLDivElement | null }, recordId: string) {
  const last = useRef<string | null>(null);
  // Runs after every render: the item may show up later than the record (a cleared search, the list behind an open
  // record on a narrow screen).
  useLayoutEffect(() => {
    if (last.current === recordId) return;
    const box = scroller.current;
    const item = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!box || !item || !box.clientHeight) return;
    last.current = recordId;
    const frame = box.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(box).paddingTop) || 0;
    if (row.top < frame.top + pad) box.scrollTop -= frame.top + pad - row.top;
    else if (row.bottom > frame.bottom - pad) box.scrollTop += row.bottom - frame.bottom + pad;
  });
}

export interface EditorPageProps extends Omit<AppShellProps, 'children' | 'skeleton' | 'loading'> {
  /** The `PageHeader` of the whole list: its name. */
  header?: ReactNode;
  /** Search over the list: an `Input` with the `search` leading icon. Over the list, it takes the width the filters leave. */
  search?: ReactNode;
  /** Filter control right after the search: a "Filter" outline `IconButton` (`filter-alt-2`). */
  filters?: ReactNode;
  /** The button that adds a record, `primary`, after the filters: an `IconButton` with `add-round`, labeled "New Formula". */
  add?: ReactNode;
  /**
   * Pinned records, over the cards: `line` `Tabs` with `deselectable`, one tab each, the open record's selected. `false`
   * while nothing is pinned: their row stays empty, so the cards don't move with the first pin. On a narrow screen
   * they are over the list, without an empty row.
   */
  pinned?: ReactNode;
  /**
   * The records: one `ItemGroup` of button `Item`s. The open record's item is `selected` with `aria-current`; the
   * list scrolls to it when it opens from somewhere else.
   */
  list?: ReactNode;
  /** Nothing to list (no records, no search results): an `Empty` size `s` in place of the list. */
  listEmpty?: ReactNode;
  /** Name of the list ("Formulas & Variables"): the page title next to the back button on a narrow screen. */
  listTitle: string;
  /** Id of the open record, `''` while none is. When it changes the editor starts at the top, and the list scrolls to its item. */
  recordId: string;
  /**
   * The open record's settings: a `Widget` with the record's name as its title and its fields in `EditorFields`. As
   * wide as the list (`width23`), next to it.
   */
  settings?: ReactNode;
  /** What the record is made of (the expression of a formula): `Widget`s in the wide column, right of the settings. */
  children?: ReactNode;
  /** No record is open: an `Empty` that says to pick one, in place of the cards. */
  recordEmpty?: ReactNode;
  /**
   * `Widget`s that inform about the record rather than edit it (where it is used). Under the settings, in the same
   * column. When the editor is under `sm` (640px) all cards are one column: settings, `children`, `aside`.
   */
  aside?: ReactNode;
  /**
   * Narrow screens (content area under `md`, 768px) show one thing at a time: the list, or with `open` the record,
   * with a back button in the page header. Wider pages show both and ignore it.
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
 * the open record on the right: its settings in a column as wide as the list, then what it is made of. List and record
 * scroll on their own, so people go through the records without losing their
 * place.
 *
 * Narrow (content area under `md`, 768px) the list takes the page; an open record replaces it, with a back button in
 * the page header.
 */
export function EditorPage({
  header,
  search,
  filters,
  add,
  pinned,
  list,
  listEmpty,
  listTitle,
  recordId,
  settings,
  children,
  recordEmpty,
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
  useOpenItemInView(listScroll.ref, recordId);
  const showList = !narrow || !open;
  const showRecord = !narrow || open;
  const footerShown = !!footer && footer.props.count > 0;
  const listLoading = loading === true;
  const recordLoading = Boolean(loading);

  // As high with tabs as without, so the cards don't move when the first record is pinned.
  const pinnedRow = pinned !== undefined && (pinned || !narrow) && (
    <div data-slot="editor-page-pinned" className="flex h-height3 shrink-0 items-center gap-l">
      {listLoading
        ? ['w-32', 'w-24', 'w-40'].map((width) => <Skeleton key={width} className={clsx('h-height1-5 rounded-full', width)} />)
        : pinned}
    </div>
  );

  return (
    <AppShell
      {...shell}
      header={
        narrow && open ? (
          <PageHeader title={listTitle} onBack={onBack} />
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
          {(search || filters || add) && (
            // With the pinned tabs beside it the toolbar takes their height, so the list and the cards start on one line.
            <div className={clsx('flex shrink-0 items-center gap-l', !narrow && pinnedRow && 'h-height3')}>
              {search && <div className="min-w-0 flex-1">{search}</div>}
              {filters}
              {add}
            </div>
          )}
          {narrow && pinnedRow}
          <Widget aria-label={listTitle} aria-busy={listLoading || undefined} className="relative min-h-0 flex-1">
            <div ref={listScroll.ref} onScroll={listScroll.update} className="min-h-0 flex-1 overflow-y-auto p-l">
              {listLoading ? <EditorListSkeleton /> : listEmpty || list}
            </div>
            <ScrollShade edge="top" show={listScroll.shades.start} className="from-surface" />
            <ScrollShade edge="bottom" show={listScroll.shades.end} className="from-surface" />
          </Widget>
        </div>

        {showRecord && (
          <div data-slot="editor-page-record" className="flex min-w-0 flex-1 flex-col gap-xl">
            {/* In line with the list's toolbar. */}
            {!narrow && pinnedRow}
            <div key={recordId} className="relative flex min-h-0 flex-1 flex-col">
              <div
                ref={recordScroll.ref}
                onScroll={recordScroll.update}
                aria-busy={recordLoading || undefined}
                className="@container min-h-0 flex-1 overflow-y-auto"
              >
                {recordEmpty && !recordLoading ? (
                  recordEmpty
                ) : (
                  <div className={clsx('flex flex-col gap-xxl cq-sm:flex-row cq-sm:items-start', footerShown && 'pb-height5')}>
                    {/* One column on a narrow editor: the wrapper dissolves, and `children` go between its two parts. */}
                    <div className="contents cq-sm:flex cq-sm:w-width23 cq-sm:shrink-0 cq-sm:flex-col cq-sm:gap-xxl">
                      <div className="order-1 flex min-w-0 flex-col gap-xxl">
                        {recordLoading ? <EditorSettingsSkeleton /> : settings}
                      </div>
                      {aside && !recordLoading && <div className="order-3 flex min-w-0 flex-col gap-xxl">{aside}</div>}
                    </div>
                    <div className="order-2 flex min-w-0 flex-col gap-xxl cq-sm:flex-1">
                      {recordLoading ? <EditorRecordSkeleton /> : children}
                    </div>
                  </div>
                )}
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
