// Example budget review (a detail page) for the DetailPage template stories: one operational budget with boards
// (tabs) like the sheets of the client's budget file, a big tree table per board, and threads on budget lines.
// Fictional US multifamily asset; amounts in USD. Built from library components only.
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import clsx from 'clsx';
import { Avatar } from '../../components/Avatar';
import { Badge, type BadgeVariant } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import type { ChartProps } from '../../components/Chart';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { PageHeader, PanelHeader, PopupHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../../components/Item';
import { KpiCard } from '../../components/KpiCard';
import { Bubble, MessageGroup, MessageSeparator } from '../../components/Message';
import { MessageInput } from '../../components/MessageInput';
import type { MessageScrollerHandle } from '../../components/MessageScroller';
import { PeriodPicker, type PeriodPreset, type PeriodValue } from '../../components/PeriodPicker';
import { Table, TableAction, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/Table';
import { ThreadPanel } from '../../components/ThreadPanel';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { DashboardItem, DashboardRow } from '../../templates/DashboardPage';
import { ChartWidget, exampleToday, widgetActions } from './realEstate';
import { MyMessage, TheirMessage, people, text } from './thread';

// ---------------------------------------------------------------------------------------------------------------
// Budget lines

/** Columns of the comparison: two years of actuals, then every version of the 2027 budget. */
export const comparisonColumns = [
  { id: 'a2025', group: 'actuals', name: '2025' },
  { id: 'a2026', group: 'actuals', name: '2026' },
  { id: 'v1', group: 'budget', name: 'V1' },
  { id: 'v2', group: 'budget', name: 'V2' },
  { id: 'v3', group: 'budget', name: 'V3' },
  { id: 'v4', group: 'budget', name: 'V4' },
] as const;
type ColumnId = (typeof comparisonColumns)[number]['id'];
const columnGroups = [
  { id: 'actuals', name: 'Actuals' },
  { id: 'budget', name: 'Operational budget 2027' },
] as const;

type Values = [number, number, number, number, number, number];

export interface BudgetLine {
  id: string;
  /** GL account number, on account lines (leaves). */
  account?: string;
  /** Sentence case. */
  name: string;
  values?: Values;
  children?: BudgetLine[];
}

const leaf = (account: string, name: string, values: Values): BudgetLine => ({ id: account, account, name, values });

const income: BudgetLine = {
  id: 'income',
  name: 'Income',
  children: [
    {
      id: 'residential',
      name: 'Residential income',
      children: [
        leaf('40100.000', 'Gross potential rent', [3912400, 4068900, 4231700, 4231700, 4252800, 4252800]),
        leaf('40200.000', 'Loss to lease', [-84200, -61300, -52900, -52900, -48600, -48600]),
        leaf('40300.000', 'Vacancy loss', [-247800, -203400, -190400, -211600, -191400, -191400]),
        leaf('40400.000', 'Concessions', [-38500, -22100, -18000, -18000, -15000, -15000]),
      ],
    },
    {
      id: 'storage',
      name: 'Storage income',
      children: [leaf('41290.000', 'Storage income', [4238, 9935, 11400, 11400, 11400, 11400])],
    },
    {
      id: 'parking',
      name: 'Residential parking income',
      children: [leaf('41170.000', 'Parking/garage income', [125, 175, 2200, 2200, 12000, 12000])],
    },
    {
      id: 'other',
      name: 'Other residential income',
      children: [
        {
          id: 'fees',
          name: 'Charges and fees',
          children: [
            leaf('41510.000', 'Administrative fees', [7400, 34225, 39800, 39800, 39800, 39800]),
            leaf('41520.000', 'Amenity fees', [0, 650, 0, 0, 0, 0]),
            leaf('41530.000', 'Appliance rental', [0, 0, 0, 0, 0, 0]),
          ],
        },
        {
          id: 'reimbursements',
          name: 'Utility reimbursements',
          children: [
            leaf('40755.000', 'RUBS water', [78819, 74134, 82000, 82000, 88600, 88600]),
            leaf('40650.000', 'Expense recovery', [12300, 14800, 15200, 15200, 15200, 15200]),
          ],
        },
      ],
    },
    {
      id: 'baddebt',
      name: 'Bad debt',
      children: [leaf('46000.000', 'Bad debt write off', [-71600, -74900, -76200, -76200, -51000, -51000])],
    },
  ],
};

const expenses: BudgetLine = {
  id: 'expenses',
  name: 'Operating expenses',
  children: [
    {
      id: 'payroll',
      name: 'Payroll',
      children: [
        leaf('50100.000', 'Salaries and wages', [412000, 428500, 446000, 446000, 452000, 452000]),
        leaf('50200.000', 'Payroll taxes and benefits', [98400, 104300, 109800, 109800, 111200, 111200]),
      ],
    },
    {
      id: 'repairs',
      name: 'Repairs and maintenance',
      children: [
        leaf('52100.000', 'Repairs and maintenance', [146200, 158900, 162000, 162000, 158000, 158000]),
        leaf('52300.000', 'Turnover costs', [88300, 79600, 76000, 76000, 74000, 74000]),
      ],
    },
    {
      id: 'utilities',
      name: 'Utilities',
      children: [
        leaf('53100.000', 'Electricity', [64100, 66800, 70100, 70100, 71400, 71400]),
        leaf('53200.000', 'Water and sewer', [92700, 95300, 99800, 99800, 101200, 101200]),
      ],
    },
    {
      id: 'taxes',
      name: 'Real estate taxes',
      children: [leaf('54100.000', 'Real estate taxes', [388000, 401600, 418000, 418000, 418000, 418000])],
    },
    {
      id: 'insurance',
      name: 'Insurance',
      children: [leaf('55100.000', 'Property insurance', [121400, 138900, 152000, 152000, 149500, 149500])],
    },
    {
      id: 'management',
      name: 'Management fees',
      children: [leaf('56100.000', 'Management fees', [109600, 117200, 121500, 121500, 122600, 122600])],
    },
  ],
};

const sum = (lines: BudgetLine[]): Values =>
  lines.map(total).reduce((a, b) => a.map((v, i) => v + b[i]) as Values, [0, 0, 0, 0, 0, 0] as Values);
/** A line's values: its own (account) or the sum of its children (group). */
const total = (line: BudgetLine): Values => line.values ?? sum(line.children ?? []);

/** Net operating income: total income minus operating expenses. A formula line, no children. */
const noi: BudgetLine = {
  id: 'noi',
  name: 'Net operating income',
  values: total(income).map((v, i) => v - total(expenses)[i]) as Values,
};

export const budgetLines: BudgetLine[] = [income, expenses, noi];

/** Every line by id, for thread subtitles. */
const lineById = new Map<string, BudgetLine>();
const index = (l: BudgetLine) => {
  lineById.set(l.id, l);
  l.children?.forEach(index);
};
budgetLines.forEach(index);

/** "41170.000 · Parking/garage income", or the group name. */
export const lineLabel = (id: string) => {
  const line = lineById.get(id);
  if (!line) return id;
  return line.account ? `${line.account} · ${line.name}` : line.name;
};

/** Accounting format: $1,911,947, negatives in parentheses, zero as a dash. */
export const usd = (v: number) => {
  if (Math.round(v) === 0) return '–';
  const s = `$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
  return v < 0 ? `(${s})` : s;
};
/** Compact: $4.1M, $312K. */
const usdCompact = (v: number) =>
  `$${v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: Math.abs(v) >= 1e6 ? 2 : 1 })}`;

// ---------------------------------------------------------------------------------------------------------------
// Threads on budget lines

export interface BudgetThread {
  /** The budget line it is about. */
  line: string;
  version: string;
  resolved?: boolean;
  messages: { from: string; date: string; time: string; text: string }[];
}

export const budgetThreads: BudgetThread[] = [
  {
    line: '46000.000',
    version: 'V3',
    messages: [
      { from: 'sarah', date: 'Sep 8', time: '10:14', text: 'Bad debt should drop next year: we now screen applicants with stricter income checks.' },
      { from: 'omar', date: 'Sep 9', time: '09:02', text: '@Alex Morgan the 2026 actual is 1.8% of gross potential rent, V3 assumes 1.2%. Can we get the screening policy as backup?' },
      { from: 'sarah', date: 'Sep 9', time: '11:40', text: 'Policy is in the shared folder, effective since August.' },
    ],
  },
  {
    line: '41170.000',
    version: 'V3',
    messages: [
      { from: 'sarah', date: 'Sep 24', time: '16:20', text: 'VIP parking program from January: $25 per reserved space, 40 spaces, so parking income goes up in V3.' },
      { from: 'me', date: 'Sep 25', time: '14:47', text: 'Ok, approved for V3.' },
    ],
  },
  {
    line: '41290.000',
    version: 'V3',
    messages: [
      { from: 'david', date: 'Sep 8', time: '15:05', text: 'Storage units are fully let since June, so the budget stays flat at the current rent.' },
      { from: 'maria', date: 'Sep 8', time: '15:31', text: 'Okay, this is clear.' },
    ],
  },
  {
    line: '40650.000',
    version: 'V3',
    messages: [{ from: 'sarah', date: 'Sep 9', time: '08:55', text: 'Vacant cost recovery for electricity, billed back at move-in.' }],
  },
  {
    line: '40755.000',
    version: 'V3',
    resolved: true,
    messages: [
      { from: 'sarah', date: 'Oct 13', time: '12:10', text: 'Working with the billing provider on a higher water bill-back rate.' },
      { from: 'omar', date: 'Oct 14', time: '09:30', text: 'New rate confirmed, V3 updated.' },
    ],
  },
];

export const threadFor = (line: string, threads = budgetThreads) => threads.find((t) => t.line === line);

/** The conversation of one thread, grouped by date, with your new messages after it. */
function ThreadMessages({ thread, sent }: { thread?: BudgetThread; sent: string[] }) {
  const days: { date: string; messages: BudgetThread['messages'] }[] = [];
  for (const m of thread?.messages ?? []) {
    const day = days[days.length - 1];
    if (day?.date === m.date) day.messages.push(m);
    else days.push({ date: m.date, messages: [m] });
  }
  return (
    <>
      {days.map((day) => (
        <MessageGroup key={day.date}>
          <MessageSeparator>{day.date}</MessageSeparator>
          {day.messages.map((m, i) =>
            m.from === 'me' ? (
              <MyMessage key={i} time={m.time}>
                <Bubble>{text(m.text)}</Bubble>
              </MyMessage>
            ) : (
              <TheirMessage key={i} from={m.from} time={m.time}>
                <Bubble>{text(m.text)}</Bubble>
              </TheirMessage>
            ),
          )}
        </MessageGroup>
      ))}
      {sent.length > 0 && <MessageSeparator>Today</MessageSeparator>}
      {sent.map((s, i) => (
        <MyMessage key={`sent-${i}`} time="Now">
          <Bubble>{text(s)}</Bubble>
        </MyMessage>
      ))}
    </>
  );
}

/**
 * The thread of one budget line in an inline `ThreadPanel` (for the page's side `panel`): the line in the subtitle,
 * Resolve Thread in the header, the messages, and the input. A line without a thread shows the empty state.
 */
export function LineThreadPanel({
  line,
  threads = budgetThreads,
  onResolve,
  onClose,
}: {
  line: string;
  threads?: BudgetThread[];
  onResolve?: (line: string) => void;
  onClose?: () => void;
}) {
  const thread = threadFor(line, threads);
  const [sent, setSent] = useState<string[]>([]);
  const scroller = useRef<MessageScrollerHandle>(null);
  // Another line's thread: start with no new messages.
  useEffect(() => setSent([]), [line]);
  const empty = !thread && sent.length === 0;
  return (
    <ThreadPanel
      inline
      title={thread?.resolved ? 'Resolved Thread' : 'Thread'}
      subtitle={`${lineLabel(line)} · ${thread?.version ?? 'V3'}`}
      onClose={onClose}
      action={
        thread &&
        !thread.resolved && (
          <IconButton icon="check-ring" label="Resolve Thread" variant="ghost" size="s" onClick={() => onResolve?.(line)} />
        )
      }
      input={
        <MessageInput
          people={people}
          placeholder="Write a comment, @ to mention"
          onAttach={() => {}}
          onSend={({ text: t }) => {
            setSent((s) => [...s, t]);
            requestAnimationFrame(() => scroller.current?.scrollToEnd());
          }}
        />
      }
      scrollerRef={scroller}
    >
      {empty ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="chat" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Comments Yet</EmptyTitle>
            <EmptyDescription>Ask about this line. Type @ to mention someone and notify them.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ThreadMessages thread={thread} sent={sent} />
      )}
    </ThreadPanel>
  );
}

/**
 * Every thread of the budget in an inline drawer `Container` (for the page's side `panel`): one multiline `Item`
 * per thread with the author, the latest message, the line, the version and the comment count. Opens a thread.
 */
export function BudgetThreadsPanel({
  threads = budgetThreads,
  onOpen,
  onClose,
}: {
  threads?: BudgetThread[];
  onOpen?: (line: string) => void;
  onClose?: () => void;
}) {
  const open = threads.filter((t) => !t.resolved).length;
  return (
    <Container
      variant="drawer"
      inline
      aria-label="Threads"
      header={
        <PanelHeader
          title="Threads"
          subtitle={`${open} open · ${threads.length - open} resolved`}
          onClose={onClose}
          action={<IconButton icon="filter-alt-2" label="Filter Threads" variant="ghost" size="s" />}
        />
      }
    >
      <ItemGroup variant="multiline">
        {threads.map((t) => {
          const last = t.messages[t.messages.length - 1];
          const n = t.messages.length;
          return (
            <Item key={t.line} as="button" onClick={() => onOpen?.(t.line)}>
              <ItemMedia variant="avatar">
                <Avatar name={people.find((p) => p.id === last.from)?.name} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{last.text}</ItemTitle>
                <ItemDescription>
                  {lineLabel(t.line)} · {t.version} · {n} {n === 1 ? 'comment' : 'comments'} · {last.date}
                </ItemDescription>
              </ItemContent>
              {t.resolved && (
                <ItemActions>
                  <Badge size="xs" variant="success-muted" leadingIcon="check-ring" label="Resolved" />
                </ItemActions>
              )}
            </Item>
          );
        })}
      </ItemGroup>
    </Container>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Page header and board bar

/**
 * Closes an open popup on a pointer down outside `root` or on Escape. Escape returns the focus to the button that
 * opened it (the one with `aria-expanded` in `root`), so keyboard users go on from where they were.
 * Returns that function, for a pick that closes the popup too.
 */
export function useDismiss(open: boolean, root: RefObject<HTMLElement | null>, close: () => void) {
  const closeAndFocus = useCallback(() => {
    close();
    root.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus();
  }, [root, close]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAndFocus();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, root, close, closeAndFocus]);
  return closeAndFocus;
}

export type BudgetStatus = 'Draft' | 'Review';

/** The statuses a budget switches between, with what each one is for. */
export const budgetStatuses: { id: BudgetStatus; variant: BadgeVariant; description: string }[] = [
  {
    id: 'Draft',
    variant: 'secondary',
    description: 'Edit raw data, mark rows as negative or positive, exclude and include general ledgers',
  },
  {
    id: 'Review',
    variant: 'accent-muted',
    description: 'Review data using widgets, reply to existing threads and start new ones, export for the PMC',
  },
];

/**
 * The budget's status as a header badge with a trailing arrow: it opens a dropdown of the statuses, each with its
 * description, the current one selected. Picking one switches the status, and the page with it.
 */
export function StatusMenu({
  value,
  defaultOpen = false,
  onChange,
}: {
  value: BudgetStatus;
  /** Start with the dropdown open. For previews. */
  defaultOpen?: boolean;
  /** Called with the status picked; the page switches to its view (Draft: raw data, Review: boards). */
  onChange?: (status: BudgetStatus) => void;
}) {
  const status = value;
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeAndFocus = useDismiss(open, root, close);
  const current = budgetStatuses.find((s) => s.id === status)!;
  return (
    <div ref={root} className="relative">
      <Badge
        variant={current.variant}
        interactive
        label={current.id}
        trailingIcon="expand-down"
        aria-label={`Status ${current.id}, change status`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <div className="absolute top-full left-0 z-20 mt-s">
          <Container variant="dropdown" size="m" aria-label="Status">
            <ItemGroup variant="multiline">
              {budgetStatuses.map((s) => (
                <Item
                  key={s.id}
                  as="button"
                  selected={s.id === status}
                  aria-current={s.id === status || undefined}
                  onClick={() => {
                    onChange?.(s.id);
                    closeAndFocus();
                  }}
                >
                  <ItemContent>
                    <ItemTitle>{s.id}</ItemTitle>
                    <ItemDescription>{s.description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </Container>
        </div>
      )}
    </div>
  );
}

/**
 * Budget review header: back to the budget list ("Internal · 2027"), the asset, a ghost arrow to switch to another
 * budget, the version picker and the status switcher (Draft or Review), then Threads (a toggle with the open count;
 * Review only), Publish and More.
 */
export function BudgetReviewHeader({
  status = 'Review',
  onStatusChange,
  threadsOpen,
  openThreads,
  onThreads,
  statusOpen,
}: {
  status?: BudgetStatus;
  onStatusChange?: (status: BudgetStatus) => void;
  threadsOpen?: boolean;
  /** Open thread count for the Threads button. Leave out for no Threads button (Draft). */
  openThreads?: number;
  onThreads?: () => void;
  /** Start with the status dropdown open. For previews. */
  statusOpen?: boolean;
}) {
  return (
    <PageHeader
      onBack={() => {}}
      backTitle="Internal · 2027"
      title="Willow Creek Apartments"
      titleAction={<IconButton icon="expand-down" label="Change Budget" variant="ghost" size="s" />}
      badges={
        <>
          <Badge variant="outline" label="V3" trailingIcon="expand-down" aria-label="Version 3, change version" onClick={() => {}} />
          <StatusMenu value={status} onChange={onStatusChange} defaultOpen={statusOpen} />
        </>
      }
      actions={
        <>
          {openThreads !== undefined && (
            <Button leadingIcon="chat" counter={openThreads} pressed={!!threadsOpen} onClick={onThreads}>
              Threads
            </Button>
          )}
          <Button variant="primary">Publish</Button>
          <IconButton icon="meatballs-menu" label="More Actions" variant="outline" size="m" />
        </>
      }
    />
  );
}

/** Ghost icon button after the board tabs. */
export const boardActions = <IconButton icon="setting-line" label="Board Settings" variant="ghost" size="s" />;

/** Who started the review and when, at the right end of the board bar. */
export const reviewInfo = (
  <>
    <Avatar size="xs" name="Maria Ortiz" title="Maria Ortiz" />
    <span>Review started 11/04/2026</span>
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// Board: Versions Comparison (one big tree table widget)

/**
 * Actuals through: the last closed month, or another month. At the start of the widget's toolbar row, so the title
 * keeps its room next to the icon buttons on every width.
 */
const actualsPresets: PeriodPreset[] = [
  { id: 'last-close', label: 'Last closed month', range: { start: new Date(2026, 8, 1), end: new Date(2026, 8, 1) } },
  { id: 'year-end', label: 'End of last year', range: { start: new Date(2025, 11, 1), end: new Date(2025, 11, 1) } },
];

function ActualsThrough() {
  const [value, setValue] = useState<PeriodValue>('last-close');
  return (
    <PeriodPicker
      variant="dropdown"
      selection="single"
      label="Actuals through"
      presets={actualsPresets}
      value={value}
      onChange={setValue}
      max={exampleToday}
      today={exampleToday}
    />
  );
}

/** Columns popup: which actuals and versions show, as checkbox items; at least one stays on. */
function ColumnsMenu({ shown, onChange }: { shown: ColumnId[]; onChange: (shown: ColumnId[]) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const toggle = (id: ColumnId, on: boolean) => {
    const next = comparisonColumns.map((c) => c.id).filter((c) => (c === id ? on : shown.includes(c)));
    if (next.length) onChange(next);
  };
  return (
    <div ref={root} className="relative">
      <IconButton
        icon="table"
        label="Columns"
        variant="ghost"
        size="s"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <div className="absolute top-full right-0 z-20 mt-s">
          <Container variant="popup" size="s" header={<PopupHeader title="Columns" />}>
            <ItemGroup variant="single">
              {comparisonColumns.map((c) => {
                const on = shown.includes(c.id);
                return (
                  <Item key={c.id} as="label" selected={on}>
                    <ItemMedia>
                      <Checkbox checked={on} onChange={(e) => toggle(c.id, e.target.checked)} />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{c.group === 'actuals' ? `Actuals ${c.name}` : c.name}</ItemTitle>
                    </ItemContent>
                  </Item>
                );
              })}
            </ItemGroup>
          </Container>
        </div>
      )}
    </div>
  );
}

/**
 * The comparison as an unframed tree table: account groups and their accounts in the pinned first column, two
 * years of actuals and every budget version as column groups. A line with a thread shows a ghost `chat` badge with
 * its comment count, which opens the thread; other lines offer Start Thread on hover.
 */
export function VersionsComparisonTable({
  shown = comparisonColumns.map((c) => c.id),
  threads = budgetThreads,
  activeLine,
  onOpenThread,
  defaultOpen = ['income', 'parking', 'other', 'fees', 'baddebt', 'expenses'],
}: {
  shown?: ColumnId[];
  threads?: BudgetThread[];
  /** The line whose thread is open: its row is selected. */
  activeLine?: string;
  onOpenThread?: (line: string) => void;
  defaultOpen?: string[];
}) {
  const [open, setOpen] = useState<Set<string>>(new Set(defaultOpen));
  const columns = comparisonColumns.map((c, i) => ({ ...c, i })).filter((c) => shown.includes(c.id));
  const groups = columnGroups
    .map((g) => ({ ...g, columns: columns.filter((c) => c.group === g.id) }))
    .filter((g) => g.columns.length);
  // The first column of each group after the first starts with a 1px `line` stroke, so the groups read apart.
  const groupStart = (id: ColumnId) =>
    groups.some((g, gi) => gi > 0 && g.columns[0].id === id) ? 'border-l border-line' : undefined;

  const rows: ReactNode[] = [];
  const walk = (lines: BudgetLine[], level: number) => {
    for (const line of lines) {
      const expanded = line.children ? open.has(line.id) : undefined;
      const values = total(line);
      const thread = threadFor(line.id, threads);
      const top = level === 0 ? 'font-medium' : undefined;
      rows.push(
        <TableRow key={line.id} selected={activeLine === line.id}>
          <TableCell
            pinned
            level={level}
            expanded={expanded}
            onExpandedChange={(next) => {
              const set = new Set(open);
              if (next) set.add(line.id);
              else set.delete(line.id);
              setOpen(set);
            }}
            actions={
              !thread && (
                <TableAction icon="chat-plus" label="Start Thread" onClick={() => onOpenThread?.(line.id)} />
              )
            }
            className={clsx('whitespace-nowrap', top)}
          >
            <div className="flex items-center gap-l">
              <span className="truncate">{line.account ? `${line.account} · ${line.name}` : line.name}</span>
              {thread && (
                <Badge
                  size="s"
                  variant="ghost"
                  leadingIcon={thread.resolved ? 'check-ring' : 'chat'}
                  label={thread.messages.length}
                  aria-label={`${thread.messages.length} comments${thread.resolved ? ', resolved' : ''}, open thread`}
                  onClick={() => onOpenThread?.(line.id)}
                />
              )}
            </div>
          </TableCell>
          {columns.map((c) => (
            <TableCell key={c.id} align="right" className={clsx('whitespace-nowrap tabular-nums', top, groupStart(c.id))}>
              {usd(values[c.i])}
            </TableCell>
          ))}
        </TableRow>,
      );
      if (line.children && expanded) walk(line.children, level + 1);
    }
  };
  walk(budgetLines, 0);

  return (
    <Table framed={false}>
      <TableHeader>
        <TableRow>
          <TableHead pinned rowSpan={2}>
            Account
          </TableHead>
          {groups.map((g) => (
            <TableHead key={g.id} colSpan={g.columns.length} align="center" className={groupStart(g.columns[0].id)}>
              {g.name}
            </TableHead>
          ))}
        </TableRow>
        <TableRow>
          {columns.map((c) => (
            <TableHead key={c.id} align="right" className={groupStart(c.id)}>
              {c.name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

/** The Versions Comparison board's widget: actuals and every budget version side by side, columns on demand. */
export function VersionsComparisonWidget(props: Omit<Parameters<typeof VersionsComparisonTable>[0], 'shown'>) {
  const [shown, setShown] = useState<ColumnId[]>(comparisonColumns.map((c) => c.id));
  return (
    <Widget>
      <WidgetHeader
        title="OPB Yearly Side by Side"
        info="Operating budget lines: actuals of the last two years next to every version of the 2027 budget."
        toolbar={<ActualsThrough />}
        actions={
          <>
            <ColumnsMenu shown={shown} onChange={setShown} />
            <IconButton icon="download" label="Export" variant="ghost" size="s" />
            <IconButton icon="full" label="Full Screen" variant="ghost" size="s" />
            <IconButton icon="meatballs-menu" label="More" variant="ghost" size="s" />
          </>
        }
      />
      <WidgetBody flush>
        <VersionsComparisonTable {...props} shown={shown} />
      </WidgetBody>
    </Widget>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Board: Version Analysis (several widgets: dashboard layout)

const versionNames = ['2025 actual', '2026 actual', 'V1', 'V2', 'V3', 'V4'];
const incomeTotals = total(income);
const expenseTotals = total(expenses);
const noiTotals = noi.values!;
/** KPI delta from one value to another; `higherIsGood` decides its color. */
const delta = (now: number, before: number, higherIsGood = true) => {
  const v = ((now - before) / Math.abs(before)) * 100;
  const flat = Math.abs(v) < 0.05;
  return {
    value: `${flat ? '' : v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%`,
    direction: flat ? ('flat' as const) : v > 0 ? ('up' as const) : ('down' as const),
    good: higherIsGood ? v > 0 : v < 0,
  };
};

const noiByVersion: ChartProps = {
  type: 'column',
  data: versionNames.map((version, i) => ({ version, noi: noiTotals[i] })),
  category: 'version',
  series: [{ key: 'noi', name: 'Net operating income' }],
  format: usdCompact,
};

const incomeMix: ChartProps = {
  type: 'donut',
  data: (income.children ?? [])
    .filter((l) => l.id !== 'baddebt')
    .map((l) => ({ line: l.name, v3: total(l)[4] })),
  category: 'line',
  series: [{ key: 'v3', name: 'V3' }],
  format: usdCompact,
  totalLabel: 'V3, before bad debt',
};

/** KPI cards for V3 and two charts across versions, as `DashboardRow`s for a `dashboard` board. */
export const versionAnalysisRows = (
  <>
    <DashboardRow>
      <KpiCard
        label="Total income"
        info="All income lines of V3, net of loss to lease, vacancy, concessions and bad debt."
        value={usdCompact(incomeTotals[4])}
        delta={delta(incomeTotals[4], incomeTotals[3])}
        comparison="V3 vs V2"
      />
      <KpiCard
        label="Operating expenses"
        info="All operating expense lines of V3, before capital expenditure."
        value={usdCompact(expenseTotals[4])}
        delta={delta(expenseTotals[4], expenseTotals[3], false)}
        comparison="V3 vs V2"
      />
      <KpiCard
        label="Net operating income"
        info="Total income minus operating expenses."
        value={usdCompact(noiTotals[4])}
        delta={delta(noiTotals[4], noiTotals[1])}
        comparison="V3 vs 2026 actual"
        trend={[...noiTotals]}
      />
    </DashboardRow>
    <DashboardRow>
      <DashboardItem width="two-thirds">
        <ChartWidget title="Net Operating Income by Version" chart={noiByVersion} />
      </DashboardItem>
      <ChartWidget title="Income Mix" chart={{ ...incomeMix, size: 's' }} />
    </DashboardRow>
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// Board: Validator (one table widget)

type CheckResult = 'Passed' | 'Warning' | 'Failed';
const resultBadge: Record<CheckResult, BadgeVariant> = {
  Passed: 'success-muted',
  Warning: 'warning-muted',
  Failed: 'danger-muted',
};

const checks: { check: string; line: string; result: CheckResult; details: string }[] = [
  { check: 'Every income account has a budget', line: 'Income', result: 'Passed', details: '14 of 14 accounts' },
  { check: 'Vacancy loss is 3–8% of gross potential rent', line: '40300.000 · Vacancy loss', result: 'Passed', details: '4.5%' },
  { check: 'Bad debt is at least 1.5% of gross potential rent', line: '46000.000 · Bad debt write off', result: 'Warning', details: '1.2%; 2026 actual 1.8%' },
  { check: 'Change from the previous version is under 25%', line: '41170.000 · Parking/garage income', result: 'Warning', details: '+445% vs V2' },
  { check: 'Payroll matches the staffing plan', line: '50100.000 · Salaries and wages', result: 'Passed', details: '9 positions' },
  { check: 'Real estate taxes match the assessment', line: '54100.000 · Real estate taxes', result: 'Failed', details: 'Assessment $425,300' },
  { check: 'Insurance renewal quote is attached', line: '55100.000 · Property insurance', result: 'Passed', details: 'Quote of Oct 02, 2026' },
  { check: 'Management fee is 3% of total income', line: '56100.000 · Management fees', result: 'Passed', details: '3.0%' },
];

/** The Validator board's widget: the checks V3 must pass before it is published, with their results. */
export function ValidatorWidget() {
  return (
    <Widget>
      <WidgetHeader
        title="Validation Checks"
        info="Rules each budget version must pass before it is published."
        actions={widgetActions}
      />
      <WidgetBody flush>
        <Table framed={false}>
          <TableHeader>
            <TableRow>
              <TableHead pinned>Check</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {checks.map((c) => (
              <TableRow key={c.check}>
                <TableCell pinned className="whitespace-nowrap">
                  {c.check}
                </TableCell>
                <TableCell className="whitespace-nowrap">{c.line}</TableCell>
                <TableCell>
                  <Badge size="xs" variant={resultBadge[c.result]} label={c.result} />
                </TableCell>
                <TableCell className="whitespace-nowrap">{c.details}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </WidgetBody>
    </Widget>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Board: Total Units (one table widget)

const floorPlans = [
  { plan: 'A1 · 1 bed, 1 bath', units: 64, sqft: 712, occupied: 60, market: 1640, budget: 1685 },
  { plan: 'A2 · 1 bed, 1 bath, den', units: 38, sqft: 845, occupied: 36, market: 1790, budget: 1840 },
  { plan: 'B1 · 2 bed, 2 bath', units: 72, sqft: 1064, occupied: 68, market: 2150, budget: 2210 },
  { plan: 'B2 · 2 bed, 2 bath, corner', units: 24, sqft: 1182, occupied: 22, market: 2320, budget: 2385 },
  { plan: 'C1 · 3 bed, 2 bath', units: 18, sqft: 1326, occupied: 17, market: 2640, budget: 2710 },
];

/** The Total Units board's widget: units per floor plan with occupancy and rents, and a total line. */
export function UnitsWidget() {
  const units = floorPlans.reduce((n, p) => n + p.units, 0);
  const occupied = floorPlans.reduce((n, p) => n + p.occupied, 0);
  const avg = (key: 'sqft' | 'market' | 'budget') => floorPlans.reduce((n, p) => n + p[key] * p.units, 0) / units;
  const num = (v: number) => Math.round(v).toLocaleString('en-US');
  const cells = (p: { units: number; sqft: number; occupied: number; market: number; budget: number }, strong?: boolean) =>
    [num(p.units), num(p.sqft), `${((p.occupied / p.units) * 100).toFixed(1)}%`, `$${num(p.market)}`, `$${num(p.budget)}`].map(
      (v, i) => (
        <TableCell key={i} align="right" className={clsx('whitespace-nowrap tabular-nums', strong && 'font-medium')}>
          {v}
        </TableCell>
      ),
    );
  return (
    <Widget>
      <WidgetHeader title="Units by Floor Plan" actions={widgetActions} />
      <WidgetBody flush>
        <Table framed={false}>
          <TableHeader>
            <TableRow>
              <TableHead pinned>Floor plan</TableHead>
              <TableHead align="right">Units</TableHead>
              <TableHead align="right">Avg sq ft</TableHead>
              <TableHead align="right">Occupancy</TableHead>
              <TableHead align="right">Market rent</TableHead>
              <TableHead align="right">V3 rent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {floorPlans.map((p) => (
              <TableRow key={p.plan}>
                <TableCell pinned className="whitespace-nowrap">
                  {p.plan}
                </TableCell>
                {cells(p)}
              </TableRow>
            ))}
            <TableRow>
              <TableCell pinned className="font-medium whitespace-nowrap">
                Total
              </TableCell>
              {cells({ units, sqft: avg('sqft'), occupied, market: avg('market'), budget: avg('budget') }, true)}
            </TableRow>
          </TableBody>
        </Table>
      </WidgetBody>
    </Widget>
  );
}
