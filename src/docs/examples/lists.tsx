// Example lists of the portal for the ListPage template stories: a simple grouped table (Settings > Mapping >
// Units) and a complex one (Operational budgets) with its analysis alert. Built from library components only.
import { useCallback, useRef, useState, type ReactNode } from 'react';
import asset01 from '../../assets/photos/asset-01.jpg';
import asset02 from '../../assets/photos/asset-02.jpg';
import asset03 from '../../assets/photos/asset-03.jpg';
import asset04 from '../../assets/photos/asset-04.jpg';
import asset05 from '../../assets/photos/asset-05.jpg';
import asset06 from '../../assets/photos/asset-06.jpg';
import asset07 from '../../assets/photos/asset-07.jpg';
import asset08 from '../../assets/photos/asset-08.jpg';
import asset09 from '../../assets/photos/asset-09.jpg';
import asset10 from '../../assets/photos/asset-10.jpg';
import { Alert } from '../../components/Alert';
import { Avatar } from '../../components/Avatar';
import { Badge, type BadgeVariant } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import type { FloatingFooterAction } from '../../components/Footer';
import { PageHeader } from '../../components/Header';
import { Image } from '../../components/Image';
import { Input } from '../../components/Input';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../../components/Item';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPerPage,
  PaginationPrevious,
  paginationRange,
} from '../../components/Pagination';
import { Skeleton } from '../../components/Skeleton';
import {
  Table,
  TableAction,
  TableBody,
  TableCell,
  TableCellContent,
  TableHead,
  TableHeader,
  TableImage,
  TableRow,
  TableRowTrigger,
} from '../../components/Table';
import { useDismiss } from './budgetReview';

// ---------------------------------------------------------------------------------------------------------------
// Shared bits

type SortDir = 'asc' | 'desc' | false;

/** One sorted column at a time; each click goes ascending → descending → unsorted. */
function useSort<K extends string>() {
  const [sort, setSort] = useState<{ key: K; dir: 'asc' | 'desc' } | null>(null);
  const head = (key: K) => ({
    sort: (sort?.key === key ? sort.dir : false) as SortDir,
    onSort: () => setSort(sort?.key !== key ? { key, dir: 'asc' } : sort.dir === 'asc' ? { key, dir: 'desc' } : null),
  });
  return { sort, head };
}

function compare(a: string | number, b: string | number) {
  return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
}

/** Pagination for a list of `total` records: rows per page on the left, pages on the right. */
function ListPagination({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(50);
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  return (
    <Pagination>
      <PaginationPerPage
        value={perPage}
        onChange={(n) => {
          setPerPage(n);
          setPage(1);
        }}
      />
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
        </PaginationItem>
        {paginationRange(page, pageCount).map((item, i) => (
          <PaginationItem key={item === 'ellipsis' ? `ellipsis-${i}` : item}>
            {item === 'ellipsis' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink isActive={item === page} onClick={() => setPage(item)}>
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext disabled={page === pageCount} onClick={() => setPage(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Simple table: Settings > Mapping > Units

type RentStatus = 'Occupied' | 'Vacant' | 'Notice' | null;

interface Unit {
  id: string;
  /** Unit number. */
  name: string;
  rent: number;
  status: RentStatus;
  sqft: number;
  type: string | null;
  entity: string;
  updated: string | null;
}

interface UnitGroup {
  asset: string;
  /** All units of the asset; the example shows the first few. */
  count: number;
  units: Unit[];
}

const unitTypes = ['1 x 2 standard', '2 x 2 standard', '1 x 1 reno (premium)', '2 x 2 affordable', null];
const rentStatuses: RentStatus[] = ['Occupied', 'Occupied', 'Occupied', 'Notice', 'Vacant', null];
const updatedDates = ['Dec 14, 2026', 'Dec 09, 2026', null, 'Nov 30, 2026'];

function makeUnits(asset: string, entity: string, count: number, seed: number): UnitGroup {
  const shown = Math.min(count, 12);
  return {
    asset,
    count,
    units: Array.from({ length: shown }, (_, i) => {
      const n = seed + i;
      const floor = 1 + Math.floor(i / 6);
      return {
        id: `${asset}-${i}`,
        name: `${floor}${String((i % 6) + 1).padStart(2, '0')}${'ABC'[seed % 3]}`,
        rent: 1150 + ((n * 137) % 1900),
        status: rentStatuses[n % rentStatuses.length],
        sqft: 430 + ((n * 89) % 650),
        type: unitTypes[n % unitTypes.length],
        entity,
        updated: updatedDates[n % updatedDates.length],
      };
    }),
  };
}

export const unitGroups: UnitGroup[] = [
  makeUnits('Harbor View', 'Harbor View LP', 344, 1),
  makeUnits('Maple Court', 'Maple Court Holdings LLC', 333, 5),
  makeUnits('Cedar Ridge', 'Cedar Ridge Residential LLC', 212, 9),
  makeUnits('Willow Park', 'Willow Park LLC', 158, 13),
];

/** Total units in the portfolio: the pagination counts them all. */
export const unitTotal = 3825;

const statusColors: Record<Exclude<RentStatus, null>, BadgeVariant> = {
  Occupied: 'success-muted',
  Notice: 'warning-muted',
  Vacant: 'danger-muted',
};

const money = (n: number) => `$${n.toLocaleString('en-US')}/mo`;
const dash = '–';

type UnitSortKey = 'name' | 'rent' | 'sqft' | 'type' | 'entity';

/**
 * The units table: a checkbox column, tree rows grouped by asset (counter badge with the asset's unit count),
 * sortable columns, status badges and pagination under the container. Pair it with a `FloatingFooter` (`unitsSelectionActions`).
 */
export function UnitsTable({
  selected,
  onSelectedChange: setSelected,
}: {
  /** Ids of the selected units. */
  selected: Set<string>;
  onSelectedChange: (selected: Set<string>) => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'Maple Court': true,
  });
  const { sort, head } = useSort<UnitSortKey>();

  const allIds = unitGroups.flatMap((g) => g.units.map((u) => u.id));
  const toggle = (ids: string[], on: boolean) => {
    const next = new Set(selected);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    setSelected(next);
  };
  const state = (ids: string[]) => {
    const n = ids.filter((id) => selected.has(id)).length;
    return {
      checked: n > 0 && n === ids.length,
      indeterminate: n > 0 && n < ids.length,
    };
  };
  const sorted = (units: Unit[]) => {
    if (!sort) return units;
    const f = sort.dir === 'asc' ? 1 : -1;
    return [...units].sort((a, b) => compare(a[sort.key] ?? '', b[sort.key] ?? '') * f);
  };

  return (
    <Table pagination={<ListPagination total={unitTotal} />}>
      <TableHeader>
        <TableRow>
          <TableHead className="w-0">
            <Checkbox
              aria-label="Select All Units"
              {...state(allIds)}
              onChange={(e) => toggle(allIds, e.target.checked)}
            />
          </TableHead>
          <TableHead {...head('name')}>Asset / unit</TableHead>
          <TableHead align="right" {...head('rent')}>
            Actual rent
          </TableHead>
          <TableHead>Rent status</TableHead>
          <TableHead align="right" {...head('sqft')}>
            Sq ft
          </TableHead>
          <TableHead {...head('type')}>Unit type</TableHead>
          <TableHead {...head('entity')}>Legal entity</TableHead>
          <TableHead>Last updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {unitGroups.map((group) => {
          const ids = group.units.map((u) => u.id);
          const open = !!expanded[group.asset];
          return [
            <TableRow key={group.asset}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${group.asset}`}
                  {...state(ids)}
                  onChange={(e) => toggle(ids, e.target.checked)}
                />
              </TableCell>
              <TableCell
                colSpan={7}
                level={0}
                expanded={open}
                onExpandedChange={(v) => setExpanded({ ...expanded, [group.asset]: v })}
              >
                <div className="flex items-center gap-l">
                  {group.asset}
                  <Badge counter size="xs" label={group.count} />
                </div>
              </TableCell>
            </TableRow>,
            ...(open
              ? sorted(group.units).map((u) => (
                  <TableRow key={u.id} selected={selected.has(u.id)}>
                    <TableCell>
                      <Checkbox
                        aria-label={`Select unit ${u.name}`}
                        checked={selected.has(u.id)}
                        onChange={(e) => toggle([u.id], e.target.checked)}
                      />
                    </TableCell>
                    <TableCell level={1}>{u.name}</TableCell>
                    <TableCell align="right" className="whitespace-nowrap tabular-nums">
                      {money(u.rent)}
                    </TableCell>
                    <TableCell>
                      {u.status ? <Badge size="xs" variant={statusColors[u.status]} label={u.status} /> : dash}
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">
                      {u.sqft}
                    </TableCell>
                    <TableCell>{u.type ?? dash}</TableCell>
                    <TableCell>{u.entity}</TableCell>
                    <TableCell className="whitespace-nowrap">{u.updated ?? dash}</TableCell>
                  </TableRow>
                ))
              : []),
          ];
        })}
      </TableBody>
    </Table>
  );
}

/** Actions of the units list's floating footer, for the selected units. */
export const unitsSelectionActions: FloatingFooterAction[] = [
  { label: 'Edit Unit Type', itemLabel: 'Edit unit type', icon: 'edit-alt' },
  { label: 'Export', icon: 'download' },
];

export const unitsHeader = <PageHeader backTitle="Mapping" title="Units" />;

export const unitsSearch = (
  <Input leadingIcon="search" placeholder="Search by asset" aria-label="Search by asset" />
);

export const filterButton = <Button trailingIcon="filter-alt-2">Filter</Button>;

// ---------------------------------------------------------------------------------------------------------------
// Complex table: Operational budgets

type BudgetStatus = 'Draft' | 'Review' | 'Review overdue' | 'Published';

interface Budget {
  id: number;
  asset: string;
  entity: string;
  pmc: string;
  /** No photo: the image cell shows its empty `surface-muted` frame. */
  photo?: string;
  assetClass: string;
  version: number;
  status: BudgetStatus;
  assignee?: string;
  threads?: { open: number; mentions: number };
  updated: string;
}

const budgetStatus: Record<BudgetStatus, { variant: BadgeVariant; icon?: 'time' }> = {
  Draft: { variant: 'secondary' },
  Review: { variant: 'accent-muted' },
  'Review overdue': { variant: 'danger-muted', icon: 'time' },
  Published: { variant: 'success-muted' },
};

export const budgets: Budget[] = [
  {
    id: 1,
    asset: 'Cedar Point Plaza',
    entity: 'Cedar Point Retail LLC',
    pmc: 'JLL',
    photo: asset01,
    assetClass: 'Retail',
    version: 1,
    status: 'Draft',
    threads: { open: 113, mentions: 57 },
    updated: 'Sep 22, 2026 1:18 PM',
  },
  {
    id: 2,
    asset: 'Ironworks District',
    entity: 'Ironworks District LP',
    pmc: 'Hines',
    assetClass: 'Mixed use',
    version: 1,
    status: 'Review',
    assignee: 'Maria Ortiz',
    threads: { open: 97, mentions: 71 },
    updated: 'Nov 07, 2026 10:33 AM',
  },
  {
    id: 3,
    asset: 'Pathfinder Cowles Landing',
    entity: 'Pathfinder Cowles LP',
    pmc: 'Pathfinder PM',
    assetClass: 'Office',
    version: 1,
    status: 'Draft',
    threads: { open: 96, mentions: 48 },
    updated: 'Nov 03, 2026 2:15 PM',
  },
  {
    id: 4,
    asset: 'Willow Creek Apartments',
    entity: 'Willow Creek LLC',
    pmc: 'Greystar',
    photo: asset02,
    assetClass: 'Multifamily',
    version: 3,
    status: 'Review overdue',
    assignee: 'Maria Ortiz',
    threads: { open: 95, mentions: 55 },
    updated: 'Nov 01, 2026 2:44 PM',
  },
  {
    id: 5,
    asset: 'Beacon Hill Tower',
    entity: 'Beacon Hill Tower Inc',
    pmc: 'Hines',
    photo: asset03,
    assetClass: 'Office',
    version: 2,
    status: 'Review overdue',
    assignee: 'Maria Ortiz',
    threads: { open: 61, mentions: 37 },
    updated: 'Sep 21, 2026 10:12 AM',
  },
  {
    id: 6,
    asset: 'Silver Oak Business Park',
    entity: 'Silver Oak Commercial LLC',
    pmc: 'CBRE',
    photo: asset04,
    assetClass: 'Retail',
    version: 1,
    status: 'Review overdue',
    assignee: 'Peter Sloan',
    threads: { open: 52, mentions: 42 },
    updated: 'Nov 08, 2026 12:51 PM',
  },
  {
    id: 7,
    asset: 'Riverside Commons',
    entity: 'Riverside Commons II LLC',
    pmc: 'Bozzuto',
    photo: asset05,
    assetClass: 'Mixed use',
    version: 1,
    status: 'Draft',
    threads: { open: 52, mentions: 26 },
    updated: 'Nov 02, 2026 9:51 AM',
  },
  {
    id: 8,
    asset: 'Meridian Crossing',
    entity: 'Meridian Crossing LLC',
    pmc: 'Pinnacle',
    assetClass: 'Multifamily',
    version: 1,
    status: 'Review',
    assignee: 'Julia Chen',
    threads: { open: 41, mentions: 25 },
    updated: 'Nov 05, 2026 11:52 AM',
  },
  {
    id: 9,
    asset: 'Highland Village',
    entity: 'Highland Village LLC',
    pmc: 'Charger Ventures',
    photo: asset06,
    assetClass: 'Multifamily',
    version: 2,
    status: 'Review overdue',
    assignee: 'Julia Chen',
    threads: { open: 34, mentions: 21 },
    updated: 'Oct 26, 2026 10:58 AM',
  },
  {
    id: 10,
    asset: 'Summit Office Park',
    entity: 'Summit Office Park LP',
    pmc: 'CBRE',
    assetClass: 'Office',
    version: 2,
    status: 'Review overdue',
    assignee: 'Peter Sloan',
    threads: { open: 22, mentions: 14 },
    updated: 'Oct 29, 2026 4:16 PM',
  },
  {
    id: 11,
    asset: 'Acacia Villa Apartments',
    entity: 'Acacia Villa Apartments LLC',
    pmc: 'Greystar',
    photo: asset07,
    assetClass: 'Multifamily',
    version: 3,
    status: 'Published',
    assignee: 'Maria Ortiz',
    updated: 'Sep 12, 2026 12:26 PM',
  },
  {
    id: 12,
    asset: 'Weber Dock 79',
    entity: 'Dock 79 LLC',
    pmc: 'Purdy Thiel',
    photo: asset08,
    assetClass: 'Mixed use',
    version: 1,
    status: 'Published',
    assignee: 'Maria Ortiz',
    updated: 'Oct 12, 2026 12:28 PM',
  },
  {
    id: 13,
    asset: 'Maple Grove Residences',
    entity: 'Maple Grove Holdings LLC',
    pmc: 'Greystar',
    photo: asset09,
    assetClass: 'Multifamily',
    version: 2,
    status: 'Published',
    assignee: 'Maria Ortiz',
    updated: 'Oct 30, 2026 3:12 PM',
  },
  {
    id: 14,
    asset: 'Lakeside Commons',
    entity: 'Lakeside Commons LP',
    pmc: 'Bozzuto',
    photo: asset10,
    assetClass: 'Mixed use',
    version: 3,
    status: 'Published',
    assignee: 'Maria Ortiz',
    updated: 'Nov 02, 2026 9:47 AM',
  },
];

type BudgetSortKey = 'asset' | 'assetClass' | 'status' | 'threads' | 'updated';

/** Statuses in workflow order, the order they sort in. */
const budgetStatusOrder: BudgetStatus[] = ['Draft', 'Review', 'Review overdue', 'Published'];

const budgetSortValue = (b: Budget, key: BudgetSortKey) => {
  if (key === 'status') return budgetStatusOrder.indexOf(b.status);
  if (key === 'threads') return b.threads?.open ?? 0;
  if (key === 'updated') return Date.parse(b.updated);
  return b[key];
};

/**
 * The budgets table: the first column holds the asset photo (or its empty frame), the asset name and
 * "Legal entity · PMC"; then class, a version picker, status with the assignee, thread counts, last update
 * and a row menu. Rows are `xl` (64px) for the 64 × 48 photo.
 */
export function BudgetsTable({ rows = budgets }: { rows?: Budget[] }) {
  const { sort, head } = useSort<BudgetSortKey>();
  const shown = sort
    ? [...rows].sort(
        (a, b) => compare(budgetSortValue(a, sort.key), budgetSortValue(b, sort.key)) * (sort.dir === 'asc' ? 1 : -1),
      )
    : rows;
  return (
    <Table size="xl">
      <TableHeader>
        <TableRow>
          <TableHead pinned {...head('asset')}>
            Budget
          </TableHead>
          <TableHead {...head('assetClass')}>Class</TableHead>
          <TableHead>Versions</TableHead>
          <TableHead {...head('status')}>Status</TableHead>
          <TableHead {...head('threads')}>Threads</TableHead>
          <TableHead {...head('updated')}>Last updated</TableHead>
          <TableHead className="w-0">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shown.map((b) => {
          const status = budgetStatus[b.status];
          return (
            <TableRow key={b.id} onClick={() => {}}>
              <TableCell pinned className="whitespace-nowrap">
                <TableCellContent
                  media={<TableImage src={b.photo} placeholder="asset" />}
                  title={<TableRowTrigger>{b.asset}</TableRowTrigger>}
                  subtitle={`${b.entity} · ${b.pmc}`}
                />
              </TableCell>
              <TableCell>{b.assetClass}</TableCell>
              <TableCell>
                <Badge
                  size="s"
                  variant="ghost"
                  label={`V${b.version}`}
                  trailingIcon="expand-down"
                  aria-label={`Version ${b.version}, change version`}
                  onClick={(e) => e.stopPropagation()}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-l">
                  <Badge size="xs" variant={status.variant} interactive={false} leadingIcon={status.icon} label={b.status} />
                  {b.assignee && <Avatar size="xs" name={b.assignee} title={b.assignee} />}
                </div>
              </TableCell>
              <TableCell>
                {b.threads ? (
                  <div className="flex items-center gap-s">
                    <Badge
                      size="s"
                      variant="ghost"
                      leadingIcon="chat"
                      label={b.threads.open}
                      aria-label={`${b.threads.open} open threads`}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Badge
                      size="s"
                      variant="ghost"
                      leadingIcon="e-mail"
                      label={b.threads.mentions}
                      aria-label={`${b.threads.mentions} mentions`}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                ) : (
                  dash
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap">{b.updated}</TableCell>
              <TableCell
                actionsVisible
                actions={
                  <TableAction icon="meatballs-menu" label="More Actions" onClick={(e) => e.stopPropagation()} />
                }
              />
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/**
 * Share of published budgets: a `secondary` badge, in success colors only once every budget is published.
 */
export function PublishedBadge({ percent }: { percent: number }) {
  return percent === 100 ? (
    <Badge variant="success-muted" label="100% published" />
  ) : (
    <Badge variant="secondary" interactive={false} label={`${percent}% published`} />
  );
}

/**
 * Budgets page header: the list ("Operational Budgets", disabled color) and the current stage and year, a ghost
 * arrow button to pick another stage and year (its menu is specified with the Operational budget pages), the
 * budget count with the menu's Operational icon, the published share, and More.
 */
const budgetsHeaderWith = (badges?: ReactNode) => (
  <PageHeader
    backTitle="Operational Budgets"
    title="Internal · 2027"
    titleAction={<IconButton icon="expand-down" label="Change Stage and Year" variant="ghost" size="s" />}
    badges={badges}
    actions={<IconButton icon="meatballs-menu" label="More Actions" variant="outline" size="m" />}
  />
);

const publishedPercent = Math.round((100 * budgets.filter((b) => b.status === 'Published').length) / budgets.length);

/** `shown`: how many budgets match the search and filters; all of them by default. */
const budgetsBadges = (shown = budgets.length) => (
  <>
    <Badge variant="outline" interactive={false} leadingIcon="wallet-alt" label={`${shown} of ${budgets.length}`} />
    <PublishedBadge percent={publishedPercent} />
  </>
);

export const budgetsHeader = budgetsHeaderWith(budgetsBadges());
/** A search with no matches: none of the budgets show. */
export const budgetsHeaderNoResults = budgetsHeaderWith(budgetsBadges(0));
/** Budgets are loading: a skeleton in place of each badge. */
export const budgetsHeaderLoading = budgetsHeaderWith(
  <>
    <Skeleton shape="circle" className="h-height1-5 w-20" />
    <Skeleton shape="circle" className="h-height1-5 w-24" />
  </>,
);
/** No budgets yet, or they could not be loaded: nothing to count. */
export const budgetsHeaderEmpty = budgetsHeaderWith();

export const budgetsSearch = (
  <Input
    leadingIcon="search"
    placeholder="Search assets, entities, PMCs"
    aria-label="Search budgets"
  />
);

/** Import at the right end of the toolbar: a ghost upload icon button and the accepted files. */
export const budgetsActions = (
  <div className="flex items-center gap-s">
    <IconButton icon="upload" label="Import Budgets" variant="ghost" size="m" aria-describedby="budgets-import-hint" />
    <span id="budgets-import-hint" className="text-body-s text-on-surface-muted">
      Import xlsx or xlsm files up to 25 MB each
    </span>
  </div>
);

// ---------------------------------------------------------------------------------------------------------------
// Analysis alert: imported budget files were analyzed and wait for the user

/** A budget whose imported file was analyzed, and when the analysis finished. */
interface AnalyzedBudget {
  budget: Budget;
  analyzed: string;
}

const analyzed = (id: number, date: string): AnalyzedBudget => ({ budget: budgets.find((b) => b.id === id)!, analyzed: date });

/**
 * Budgets with analyzed files, newest analysis first: ready for the user to finalize the new version, or failed
 * (the file needs fixing and a new upload).
 */
export const analyzedBudgets: Record<'finalize' | 'failed', AnalyzedBudget[]> = {
  finalize: [analyzed(4, 'Dec 15, 2026 11:42 AM'), analyzed(1, 'Dec 15, 2026 10:05 AM')],
  failed: [
    analyzed(10, 'Dec 15, 2026 11:58 AM'),
    analyzed(7, 'Dec 15, 2026 9:37 AM'),
    analyzed(3, 'Dec 14, 2026 4:12 PM'),
  ],
};

/**
 * An alert button with the number of budgets it acts on and a trailing arrow. It opens a popup listing them:
 * the first column of the budgets table (photo, asset, "Legal entity · PMC") and, at the right, when the analysis
 * finished. Picking a budget opens it (in the example the popup just closes).
 *
 * The popup opens under the button. When the alert is narrower than `sm` (a phone) the buttons stack, and the popup
 * is never wider than the button row.
 */
function AnalysisMenu({
  label,
  variant,
  items,
  defaultOpen = false,
}: {
  label: string;
  variant: 'primary' | 'outline';
  items: AnalyzedBudget[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeAndFocus = useDismiss(open, root, close);
  return (
    // Narrower than `sm` the buttons stack and each takes the full row, so its popup can span the row under it.
    <div ref={root} className="relative w-full cq-sm:w-auto">
      <Button
        size="s"
        variant={variant}
        counter={items.length}
        trailingIcon="expand-down"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </Button>
      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-s cq-sm:right-auto">
          <Container variant="popup" size="l" className="max-w-full" aria-label={label}>
            <ItemGroup variant="double">
              {items.map(({ budget: b, analyzed: date }) => (
                <Item key={b.id} as="button" onClick={closeAndFocus}>
                  <ItemMedia variant="image">
                    <Image src={b.photo} placeholder="asset" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{b.asset}</ItemTitle>
                    <ItemDescription>{`${b.entity} · ${b.pmc}`}</ItemDescription>
                  </ItemContent>
                  <ItemContent>
                    <ItemDescription>
                      <span className="sr-only">Analyzed </span>
                      {date}
                    </ItemDescription>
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
 * Shown above the budgets toolbar once imported budget files were analyzed and need the user: a `warning` `Alert`
 * with two buttons, each opening a popup of its budgets. Finalize Imports (primary): the analysis is done and the
 * user checks the results before the new version is added. Check Failed Imports: the file could not be imported.
 * The alert measures its own width (`@container`) to place the popups.
 */
export function BudgetAnalysisAlert({ open }: { /** Start with one popup open. For previews. */ open?: 'finalize' | 'failed' }) {
  return (
    <div className="@container">
      <Alert
        variant="warning"
        title="Budget files need your input"
        description="The analysis of the imported files has finished. Review the results to finalize the new versions, and check the files that failed."
        actions={
          <>
            <AnalysisMenu
              label="Finalize Imports"
              variant="primary"
              items={analyzedBudgets.finalize}
              defaultOpen={open === 'finalize'}
            />
            <AnalysisMenu
              label="Check Failed Imports"
              variant="outline"
              items={analyzedBudgets.failed}
              defaultOpen={open === 'failed'}
            />
          </>
        }
      />
    </div>
  );
}
