// Example raw data of a budget in Draft, for the DetailPage template stories: the general ledgers (GLs) of the
// client's budget file by month, to exclude or include, and to mark as negative or positive rows. Same fictional
// asset and V3 amounts as the budget review (budgetReview.tsx). Built from library components only.
import { useCallback, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { FloatingFooter } from '../../components/Footer';
import { PopupHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Input } from '../../components/Input';
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from '../../components/Item';
import { Switch } from '../../components/Switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/Table';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { usd, useDismiss } from './budgetReview';
import { widgetActions } from './realEstate';

// ---------------------------------------------------------------------------------------------------------------
// Ledgers

type CategoryId = 'rental' | 'other' | 'expenses' | 'balance';

/** Financial categories, the groups of the "Financial categories" view. */
const categories: { id: CategoryId; name: string }[] = [
  { id: 'rental', name: 'Rental income' },
  { id: 'other', name: 'Other income' },
  { id: 'expenses', name: 'Operating expenses' },
  { id: 'balance', name: 'Balance sheet' },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface Ledger {
  account: string;
  /** Sentence case. */
  name: string;
  category: CategoryId;
  /** Budget per month, as imported from the client's file (the sign may be wrong: rows can be marked). */
  budget: number[];
  /** T12 actuals per month (the trailing 12 months), as imported. */
  actual: number[];
}

/** An annual amount spread over 12 months by weights; the last month takes the rounding rest. */
const spread = (annual: number, weights: number[] = Array(12).fill(1)) => {
  const sum = weights.reduce((a, b) => a + b, 0);
  const values = weights.map((w) => Math.round((annual * w) / sum));
  values[11] += annual - values.reduce((a, b) => a + b, 0);
  return values;
};
const flat = Array(12).fill(1);
const ramp = [0.96, 0.97, 0.98, 0.99, 1, 1, 1, 1.01, 1.02, 1.02, 1.02, 1.03];
const summer = [0.9, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.15, 1.05, 1, 0.9, 0.85];
const leasing = [1.3, 1.25, 1.2, 1.1, 1, 0.95, 0.9, 0.85, 0.85, 0.85, 0.9, 0.85];

const ledger = (
  account: string,
  name: string,
  category: CategoryId,
  annual: number,
  weights = flat,
  actualShare = 0.97,
): Ledger => ({
  account,
  name,
  category,
  budget: spread(annual, weights),
  actual: spread(Math.round(annual * actualShare), weights),
});

export const ledgers: Ledger[] = [
  ledger('15598.000', 'Accumulated amortization', 'balance', 53148, flat, 1),
  ledger('25100.000', 'Mortgage payable LT', 'balance', -167523, [0, 0, 0, 0, 1.2, 1, 1.2, 1, 1, 1, 1, 1], 1),
  ledger('40100.000', 'Gross potential rent', 'rental', 4252800, ramp, 0.96),
  ledger('40200.000', 'Loss to lease', 'rental', -48600, leasing, 1.26),
  ledger('40300.000', 'Vacancy loss', 'rental', -191400, flat, 1.06),
  ledger('40400.000', 'Concessions', 'rental', -15000, leasing, 1.47),
  ledger('40650.000', 'Expense recovery', 'other', 15200, flat, 0.97),
  // Imported with the wrong sign: marked as a positive row.
  ledger('40755.000', 'RUBS water', 'other', -88600, summer, 0.84),
  ledger('41170.000', 'Parking/garage income', 'other', 12000, flat, 0.02),
  ledger('41290.000', 'Storage income', 'other', 11400, flat, 0.87),
  ledger('41510.000', 'Administrative fees', 'other', 39800, leasing, 0.86),
  ledger('41520.000', 'Amenity fees', 'other', 0),
  ledger('41530.000', 'Appliance rental', 'other', 0),
  // Imported as a positive amount: marked as a negative row.
  ledger('46000.000', 'Bad debt write off', 'other', 51000, flat, 1.47),
  ledger('50100.000', 'Salaries and wages', 'expenses', 452000, flat, 0.95),
  ledger('50200.000', 'Payroll taxes and benefits', 'expenses', 111200, flat, 0.94),
  ledger('52100.000', 'Repairs and maintenance', 'expenses', 158000, summer, 1.01),
  ledger('52300.000', 'Turnover costs', 'expenses', 74000, leasing, 1.08),
  ledger('53100.000', 'Electricity', 'expenses', 71400, summer, 0.94),
  ledger('53200.000', 'Water and sewer', 'expenses', 101200, summer, 0.94),
  ledger('54100.000', 'Real estate taxes', 'expenses', 418000, flat, 0.96),
  ledger('55100.000', 'Property insurance', 'expenses', 149500, flat, 0.93),
  ledger('56100.000', 'Management fees', 'expenses', 122600, flat, 0.96),
];

export type RowMark = 'negative' | 'positive';

/** A value with the row's mark applied: a negative row is always negative, a positive row always positive. */
const signed = (v: number, mark?: RowMark) => (mark === 'negative' ? -Math.abs(v) : mark === 'positive' ? Math.abs(v) : v);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------------------------------------------------------
// State shared by the widget and the page's floating footer

export interface RawDataState {
  selected: Set<string>;
  setSelected: (next: Set<string>) => void;
  excluded: Set<string>;
  marks: Map<string, RowMark>;
  /** Exclude the selected rows, or include them again when every one of them is excluded. */
  toggleExcluded: () => void;
  mark: (mark: RowMark) => void;
  /** Back to the imported data: included, no mark. */
  reset: () => void;
}

/** Selection, exclusions and marks of the raw data, for `RawDataWidget` and `RawDataFooter`. */
export function useRawData(defaultSelected: string[] = []): RawDataState {
  const [selected, setSelected] = useState<Set<string>>(new Set(defaultSelected));
  const [excluded, setExcluded] = useState<Set<string>>(new Set(['15598.000', '25100.000']));
  const [marks, setMarks] = useState<Map<string, RowMark>>(
    new Map([
      ['40755.000', 'positive'],
      ['46000.000', 'negative'],
    ]),
  );
  const toggleExcluded = () => {
    const allExcluded = [...selected].every((a) => excluded.has(a));
    const next = new Set(excluded);
    selected.forEach((a) => (allExcluded ? next.delete(a) : next.add(a)));
    setExcluded(next);
  };
  const mark = (m: RowMark) => {
    const next = new Map(marks);
    selected.forEach((a) => next.set(a, m));
    setMarks(next);
  };
  const reset = () => {
    const nextExcluded = new Set(excluded);
    const nextMarks = new Map(marks);
    selected.forEach((a) => {
      nextExcluded.delete(a);
      nextMarks.delete(a);
    });
    setExcluded(nextExcluded);
    setMarks(nextMarks);
  };
  return { selected, setSelected, excluded, marks, toggleExcluded, mark, reset };
}

/**
 * The page's floating footer for the selected rows: Exclude Globally (Include Globally when every selected row is
 * excluded), Negative Row, Positive Row and Reset. An exception to the 3-action rule: all four show as buttons while
 * they fit on one line; on a narrower page the last ones move into More, and the footer stays one line.
 */
export function RawDataFooter({ state }: { state: RawDataState }) {
  const { selected, setSelected, excluded, toggleExcluded, mark, reset } = state;
  const count = selected.size;
  const allExcluded = count > 0 && [...selected].every((a) => excluded.has(a));
  return (
    <FloatingFooter
      count={count}
      countLabel={`${count} ${count === 1 ? 'row' : 'rows'} selected`}
      actions={[
        allExcluded
          ? { label: 'Include Globally', itemLabel: 'Include globally', onClick: toggleExcluded }
          : { label: 'Exclude Globally', itemLabel: 'Exclude globally', onClick: toggleExcluded },
        { label: 'Negative Row', itemLabel: 'Negative row', onClick: () => mark('negative') },
        { label: 'Positive Row', itemLabel: 'Positive row', onClick: () => mark('positive') },
        { label: 'Reset', onClick: reset },
      ]}
      onClose={() => setSelected(new Set())}
    />
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Widget

type RowKind = 'included' | 'excluded' | 'empty';
const rowKinds: { id: RowKind; name: string }[] = [
  { id: 'included', name: 'Included' },
  { id: 'excluded', name: 'Excluded' },
  { id: 'empty', name: 'Without values' },
];

/** Rows filter: a size `s` outline button with the funnel icon, opening checkbox items; at least one stays on. */
function RowsFilter({ shown, onChange }: { shown: RowKind[]; onChange: (shown: RowKind[]) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const toggle = (id: RowKind, on: boolean) => {
    const next = rowKinds.map((k) => k.id).filter((k) => (k === id ? on : shown.includes(k)));
    if (next.length) onChange(next);
  };
  return (
    <div ref={root} className="relative">
      <Button
        size="s"
        trailingIcon="filter-alt-2"
        dot={shown.length < rowKinds.length ? 'accent' : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        Rows
      </Button>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-s">
          <Container variant="popup" size="s" header={<PopupHeader title="Rows" />}>
            <ItemGroup variant="single">
              {rowKinds.map((k) => {
                const on = shown.includes(k.id);
                return (
                  <Item key={k.id} as="label" selected={on}>
                    <ItemMedia>
                      <Checkbox checked={on} onChange={(e) => toggle(k.id, e.target.checked)} />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{k.name}</ItemTitle>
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
 * The Draft page's widget: every GL of the client's budget file by month, with a checkbox per row. "Raw Data" title,
 * then the "T12 actuals" switch (adds the T12 actuals total, pinned at the right), the "Financial categories" switch
 * and the Rows filter; the search (size `m`) in the pinned column's header cell. Excluded rows are struck through; marked rows carry a "Negative row" or "Positive row" badge
 * and show their values with that sign.
 */
export function RawDataWidget({ state }: { state: RawDataState }) {
  const { selected, setSelected, excluded, marks } = state;
  const [t12, setT12] = useState(false);
  const [byCategory, setByCategory] = useState(false);
  const [shown, setShown] = useState<RowKind[]>(rowKinds.map((k) => k.id));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<CategoryId>>(new Set(['rental', 'other']));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/[$,()\s]/g, '');
    return ledgers.filter((l) => {
      const kind: RowKind = excluded.has(l.account) ? 'excluded' : 'included';
      const empty = l.budget.every((v) => v === 0) && l.actual.every((v) => v === 0);
      if (!shown.includes(kind) || (empty && !shown.includes('empty'))) return false;
      if (!q) return true;
      return (
        `${l.account} ${l.name}`.toLowerCase().includes(q) ||
        (digits !== '' && /^\d+$/.test(digits) && l.budget.some((v) => String(Math.abs(v)).includes(digits)))
      );
    });
  }, [query, shown, excluded]);

  const toggle = (accounts: string[], on: boolean) => {
    const next = new Set(selected);
    accounts.forEach((a) => (on ? next.add(a) : next.delete(a)));
    setSelected(next);
  };
  const checkState = (accounts: string[]) => {
    const n = accounts.filter((a) => selected.has(a)).length;
    return { checked: n > 0 && n === accounts.length, indeterminate: n > 0 && n < accounts.length };
  };

  // Columns: the budget per month (they scroll), then pinned at the right edge the T12 actuals total (while the switch
  // is on) and the budget total. Pinned columns keep their content width; the months are never narrower than their
  // content and share the spare width of a wide screen, so there is no gap after Dec. Switching T12 on changes no
  // pinned column: the months make room for it while they are wider than their content, otherwise the table scrolls.
  const groups = months.map((m, i) => ({ id: String(i), name: `${m} 2027`, i }));
  const groupStart = (g: number) => (g > 0 ? 'border-l border-line' : undefined);
  const value = (l: Ledger, measure: 'actual' | 'budget', i: number) => {
    const mark = marks.get(l.account);
    const row = l[measure].map((v) => signed(v, mark));
    return i < 0 ? sum(row) : row[i];
  };

  const valueCells = (get: (measure: 'actual' | 'budget', i: number) => number, strong?: boolean) => [
    ...groups.map((g, gi) => (
      <TableCell
        key={g.id}
        align="right"
        className={clsx('whitespace-nowrap tabular-nums', groupStart(gi), strong && 'font-medium')}
      >
        {usd(get('budget', g.i))}
      </TableCell>
    )),
    t12 && (
      <TableCell key="t12" pinned="end" align="right" className="font-medium whitespace-nowrap tabular-nums">
        {usd(get('actual', -1))}
      </TableCell>
    ),
    <TableCell key="total" pinned="end" align="right" className="font-medium whitespace-nowrap tabular-nums">
      {usd(get('budget', -1))}
    </TableCell>,
  ];

  const ledgerRow = (l: Ledger, level?: number) => {
    const mark = marks.get(l.account);
    const on = selected.has(l.account);
    return (
      <TableRow key={l.account} selected={on} excluded={excluded.has(l.account)}>
        <TableCell pinned level={level} className="whitespace-nowrap">
          <div className="flex items-center gap-l">
            <Checkbox
              aria-label={`Select ${l.account} ${l.name}`}
              checked={on}
              onChange={(e) => toggle([l.account], e.target.checked)}
            />
            <span className="truncate">
              {l.account} · {l.name}
            </span>
            {mark && (
              <Badge size="xs" variant="discovery-muted" label={mark === 'negative' ? 'Negative row' : 'Positive row'} />
            )}
          </div>
        </TableCell>
        {valueCells((m, i) => value(l, m, i))}
      </TableRow>
    );
  };

  const rows = byCategory
    ? categories.flatMap((c) => {
        const items = visible.filter((l) => l.category === c.id);
        if (!items.length) return [];
        const expanded = open.has(c.id);
        const accounts = items.map((l) => l.account);
        // Category totals leave excluded rows out.
        const counted = items.filter((l) => !excluded.has(l.account));
        return [
          <TableRow key={c.id}>
            <TableCell
              pinned
              level={0}
              expanded={expanded}
              onExpandedChange={(next) => {
                const set = new Set(open);
                if (next) set.add(c.id);
                else set.delete(c.id);
                setOpen(set);
              }}
              className="whitespace-nowrap"
            >
              <div className="flex items-center gap-l">
                <Checkbox
                  aria-label={`Select ${c.name}`}
                  {...checkState(accounts)}
                  onChange={(e) => toggle(accounts, e.target.checked)}
                />
                <span className="truncate">{c.name}</span>
                <Badge counter size="xs" label={items.length} />
              </div>
            </TableCell>
            {valueCells((m, i) => sum(counted.map((l) => value(l, m, i))), true)}
          </TableRow>,
          ...(expanded ? items.map((l) => ledgerRow(l, 1)) : []),
        ];
      })
    : visible.map((l) => ledgerRow(l));

  return (
    <Widget>
      <WidgetHeader
        title="Raw Data"
        controls={
          <>
            <Switch title="T12 actuals" checked={t12} onChange={(e) => setT12(e.target.checked)} />
            <Switch title="Financial categories" checked={byCategory} onChange={(e) => setByCategory(e.target.checked)} />
            <RowsFilter shown={shown} onChange={setShown} />
          </>
        }
        actions={widgetActions}
      />
      <WidgetBody flush>
        <Table
          framed={false}
          empty={
            visible.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Icon name="search" size={24} />
                  </EmptyMedia>
                  <EmptyTitle>No Rows Found</EmptyTitle>
                  <EmptyDescription>No GL matches the search and the Rows filter. Change them to see more rows.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )
          }
        >
          <TableHeader>
            <TableRow>
              <TableHead
                pinned
                rowSpan={2}
                aria-label="General ledger"
                control={
                  <Input
                    leadingIcon="search"
                    placeholder="Search GL or value"
                    aria-label="Search rows"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                }
              />
              {groups.map((g, gi) => (
                <TableHead key={g.id} align="right" className={groupStart(gi)}>
                  {g.name}
                </TableHead>
              ))}
              {t12 && (
                <TableHead pinned="end" rowSpan={2} align="right">
                  T12 actuals
                </TableHead>
              )}
              <TableHead pinned="end" align="right">
                Total
              </TableHead>
            </TableRow>
            <TableRow>
              {groups.map((g, gi) => (
                <TableHead key={g.id} align="right" className={groupStart(gi)}>
                  Budget
                </TableHead>
              ))}
              <TableHead pinned="end" align="right">
                Budget
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{rows}</TableBody>
        </Table>
      </WidgetBody>
    </Widget>
  );
}
