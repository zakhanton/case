import { useMemo, useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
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
import { Avatar } from '../Avatar';
import { Badge, type BadgeVariant } from '../Badge';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../Empty';
import { Icon } from '../Icon';
import { Input } from '../Input';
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
} from '../Pagination';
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
  tableSizes,
  type TableSize,
} from './Table';
import spec from './Table.spec.md?raw';

type Status = 'Stabilized' | 'Lease-up' | 'Renovation' | 'For sale';

interface Asset {
  id: number;
  name: string;
  address: string;
  city: string;
  units: number;
  occupancy: number;
  rent: number;
  status: Status;
  manager: string;
  photo: string;
}

const photos = [asset01, asset02, asset03, asset04, asset05, asset06, asset07, asset08, asset09, asset10];
const names = [
  'Harbor View',
  'Maple Court',
  'Cedar Ridge',
  'Willow Park',
  'Sunset Terrace',
  'Riverside Lofts',
  'Oak Hollow',
  'Pine Crest Townhomes',
  'Lakeside Commons',
  'Summit Place',
];
const streets = ['Ocean Blvd', 'Elm St', 'Ridge Rd', 'Park Ave', 'Sunset Dr', 'River Rd', 'Oak Ln', 'Pine St', 'Lake Dr', 'Summit Way'];
const cities = ['Austin, TX', 'Denver, CO', 'Phoenix, AZ', 'Raleigh, NC', 'Tampa, FL'];
const statuses: Status[] = ['Stabilized', 'Lease-up', 'Stabilized', 'Renovation', 'Stabilized', 'For sale'];
const managers = ['Anna Park', 'David Lee', 'Maria Gomez', 'James Carter', 'Olivia Chen'];

const assets: Asset[] = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  name: i < names.length ? names[i] : `${names[i % names.length]} ${Math.floor(i / names.length) + 1}`,
  address: `${100 + ((i * 137) % 900)} ${streets[i % streets.length]}`,
  city: cities[i % cities.length],
  units: 24 + ((i * 53) % 280),
  occupancy: 82 + ((i * 7) % 18),
  rent: 1150 + ((i * 89) % 1400),
  status: statuses[i % statuses.length],
  manager: managers[i % managers.length],
  photo: photos[i % photos.length],
}));

const statusColors: Record<Status, BadgeVariant> = {
  Stabilized: 'success-muted',
  'Lease-up': 'accent-muted',
  Renovation: 'warning-muted',
  'For sale': 'discovery-muted',
};

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

type SortKey = 'name' | 'units' | 'occupancy' | 'rent';
type Sort = { key: SortKey; dir: 'asc' | 'desc' } | null;

/** Sort state: each click goes ascending → descending → unsorted. */
function useSort(rows: Asset[]) {
  const [sort, setSort] = useState<Sort>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      return (typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number)) * factor;
    });
  }, [rows, sort]);
  const head = (key: SortKey) => ({
    sort: sort?.key === key ? sort.dir : (false as const),
    onSort: () =>
      setSort(sort?.key !== key ? { key, dir: 'asc' } : sort.dir === 'asc' ? { key, dir: 'desc' } : null),
  });
  return { sorted, head };
}

/** Pagination under the table: rows per page on the left, pages on the right. */
function usePaging<T>(rows: T[], initialPerPage = 10) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(initialPerPage);
  const pageCount = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * perPage, current * perPage);
  const pagination = (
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
          <PaginationPrevious disabled={current === 1} onClick={() => setPage(current - 1)} />
        </PaginationItem>
        {paginationRange(current, pageCount).map((item, i) => (
          <PaginationItem key={item === 'ellipsis' ? `ellipsis-${i}` : item}>
            {item === 'ellipsis' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink isActive={item === current} onClick={() => setPage(item)}>
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext disabled={current === pageCount} onClick={() => setPage(current + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
  return { visible, pagination };
}

/** Text-only asset table: sortable columns, a filter, status badges, hover actions. */
function AssetTable({ size = 'm', withPagination = true }: { size?: TableSize; withPagination?: boolean }) {
  const { sorted, head } = useSort(assets);
  const { visible, pagination } = usePaging(sorted);
  const rows = withPagination ? visible : sorted.slice(0, 5);
  return (
    <Table size={size} pagination={withPagination ? pagination : undefined}>
      <TableHeader>
        <TableRow>
          <TableHead {...head('name')}>Asset</TableHead>
          <TableHead actions={<TableAction icon="filter-alt-2" label="Filter" />}>City</TableHead>
          <TableHead align="right" {...head('units')}>
            Units
          </TableHead>
          <TableHead align="right" {...head('occupancy')}>
            Occupancy
          </TableHead>
          <TableHead align="right" {...head('rent')}>
            Avg rent
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((a) => (
          <TableRow key={a.id}>
            <TableCell
              actions={
                <>
                  <TableAction icon="copy" label="Copy Name" />
                  <TableAction icon="external" label="Open Asset" />
                </>
              }
            >
              {a.name}
            </TableCell>
            <TableCell>{a.city}</TableCell>
            <TableCell align="right" className="tabular-nums">
              {a.units}
            </TableCell>
            <TableCell align="right" className="tabular-nums">
              {a.occupancy}%
            </TableCell>
            <TableCell align="right" className="tabular-nums">
              {money(a.rent)}
            </TableCell>
            <TableCell>
              <Badge size="xs" variant={statusColors[a.status]} label={a.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const meta = {
  title: 'Components/Table',
  component: Table,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { size: 'm' },
  argTypes: {
    size: { control: 'inline-radio', options: tableSizes },
    pagination: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <div className="w-full">
      <AssetTable size={args.size} />
    </div>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Sortable columns (click a sort button: ascending, descending, off), a filter button, status badges,
 * cell actions on hover in the first column, and pagination under the container.
 */
export const Default: Story = {};

/** Every row height, picked by the tallest content: `s` 24px, `m` 32px, `l` 48px, `xl` 64px. */
export const RowHeights: Story = {
  render: () => (
    <div className="flex w-full flex-col gap-xxxl">
      {tableSizes.map((size) => (
        <div key={size} className="flex flex-col gap-l">
          <span className="text-caption text-on-surface-muted">size {size}</span>
          <AssetTable size={size} withPagination={false} />
        </div>
      ))}
    </div>
  ),
};

/** Header actions: sort first, then up to 3 icon buttons in all (here sort, filter and a column menu). Always visible. */
export const HeaderActions: Story = {
  render: () => (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead
            sort="asc"
            onSort={() => {}}
            actions={
              <>
                <TableAction icon="filter-alt-2" label="Filter" />
                <TableAction icon="meatballs-menu" label="Column Options" />
              </>
            }
          >
            Asset
          </TableHead>
          <TableHead sort={false} onSort={() => {}}>
            City
          </TableHead>
          <TableHead actions={<TableAction icon="filter-alt-2" label="Filter" />}>Status</TableHead>
          <TableHead align="right">Units</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.slice(0, 3).map((a) => (
          <TableRow key={a.id}>
            <TableCell>{a.name}</TableCell>
            <TableCell>{a.city}</TableCell>
            <TableCell>{a.status}</TableCell>
            <TableCell align="right">{a.units}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/**
 * Cell actions: xs ghost icon buttons at the end of a cell. They appear while the cell is hovered or focused
 * (first column), or always with `actionsVisible` (last column).
 */
export const CellActions: Story = {
  render: () => (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Asset (on hover)</TableHead>
          <TableHead>Address</TableHead>
          <TableHead>Manager (always visible)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.slice(0, 4).map((a) => (
          <TableRow key={a.id}>
            <TableCell
              actions={
                <>
                  <TableAction icon="copy" label="Copy Name" />
                  <TableAction icon="external" label="Open Asset" />
                </>
              }
            >
              {a.name}
            </TableCell>
            <TableCell>
              {a.address}, {a.city}
            </TableCell>
            <TableCell actionsVisible actions={<TableAction icon="edit" label="Change Manager" />}>
              {a.manager}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/** Interactive content in cells is a size `s` `ghost` badge (it behaves like a small button). */
export const InteractiveCells: Story = {
  render: () => (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead>Lease</TableHead>
          <TableHead>Documents</TableHead>
          <TableHead align="right">Open tasks</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.slice(0, 4).map((a, i) => (
          <TableRow key={a.id}>
            <TableCell>{a.name}</TableCell>
            <TableCell>
              <Badge size="s" variant="ghost" label={`L-${2040 + i}`} onClick={() => {}} />
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-s">
                <Badge size="s" variant="ghost" leadingIcon="file" label="Rent roll" onClick={() => {}} />
                <Badge size="s" variant="ghost" leadingIcon="file" label="Insurance" onClick={() => {}} />
              </div>
            </TableCell>
            <TableCell align="right">
              <Badge size="s" variant="ghost" label={String(i + 2)} onClick={() => {}} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/**
 * Complex cells: asset photo + name + address (`xl` rows, 64 × 48px photo), the manager with an avatar,
 * status badges, sortable numbers and pagination under the container.
 */
export const ComplexCells: Story = {
  render: () => <ComplexTable />,
};

function ComplexTable() {
  const { sorted, head } = useSort(assets);
  const { visible, pagination } = usePaging(sorted);
  return (
    <div className="w-full">
      <Table size="xl" pagination={pagination}>
        <TableHeader>
          <TableRow>
            <TableHead {...head('name')} actions={<TableAction icon="filter-alt-2" label="Filter" />}>
              Asset
            </TableHead>
            <TableHead>Manager</TableHead>
            <TableHead align="right" {...head('units')}>
              Units
            </TableHead>
            <TableHead align="right" {...head('occupancy')}>
              Occupancy
            </TableHead>
            <TableHead align="right" {...head('rent')}>
              Avg rent
            </TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((a) => (
            <TableRow key={a.id} onClick={() => {}}>
              <TableCell
                actions={<TableAction icon="external" label="Open Asset" />}
              >
                <TableCellContent
                  media={<TableImage src={a.photo} placeholder="asset" />}
                  title={<TableRowTrigger>{a.name}</TableRowTrigger>}
                  subtitle={`${a.address}, ${a.city}`}
                />
              </TableCell>
              <TableCell>
                <TableCellContent media={<Avatar size="s" name={a.manager} />} title={a.manager} />
              </TableCell>
              <TableCell align="right" className="tabular-nums">
                {a.units}
              </TableCell>
              <TableCell align="right" className="tabular-nums">
                {a.occupancy}%
              </TableCell>
              <TableCell align="right" className="tabular-nums">
                {money(a.rent)}
              </TableCell>
              <TableCell>
                <Badge size="xs" variant={statusColors[a.status]} label={a.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * Pinned first column, resizable: it stays at the left while the table scrolls sideways. Drag the grip on its edge
 * in the header (mouse, touch or pen) between 120px and 480px; arrow keys resize it from the keyboard, a double
 * click returns it to its content width. Sized by its content it never takes more than half the table's width.
 */
export const PinnedColumn: Story = {
  render: () => <PinnedTable />,
};

function PinnedTable() {
  const [width, setWidth] = useState<number>();
  return (
    <div className="flex w-full flex-col gap-l">
      <span className="text-body-s text-on-surface-muted">
        Pinned column: {width === undefined ? 'content width' : `${width}px`}
      </span>
      <div className="h-height40 w-width40 max-w-full">
        <Table size="l" onPinnedWidthChange={setWidth}>
          <TableHeader>
            <TableRow>
              <TableHead pinned>Asset</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead align="right">Units</TableHead>
              <TableHead align="right">Occupancy</TableHead>
              <TableHead align="right">Avg rent</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.slice(0, 12).map((a) => (
              <TableRow key={a.id} onClick={() => {}}>
                <TableCell pinned>
                  <TableCellContent media={<TableImage src={a.photo} placeholder="asset" />} title={<TableRowTrigger>{a.name}</TableRowTrigger>} subtitle={a.address} />
                </TableCell>
                <TableCell className="whitespace-nowrap">{a.city}</TableCell>
                <TableCell className="whitespace-nowrap">{a.manager}</TableCell>
                <TableCell align="right" className="tabular-nums">
                  {a.units}
                </TableCell>
                <TableCell align="right" className="tabular-nums">
                  {a.occupancy}%
                </TableCell>
                <TableCell align="right" className="tabular-nums">
                  {money(a.rent)}
                </TableCell>
                <TableCell>
                  <Badge size="xs" variant={statusColors[a.status]} label={a.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/**
 * Pinned last columns (`pinned="end"`): totals that stay at the right edge while the columns between scroll, each
 * with a 1px `line` stroke on its left. They stick while the table is at least `md` (768px) wide; on a narrower table
 * they scroll with the others. Pinned columns keep their content width: on a wide screen the columns between them
 * share the spare width, so there is no gap before the totals.
 */
export const PinnedLastColumns: Story = {
  render: () => (
    <div className="h-height40 w-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead pinned>Asset</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Manager</TableHead>
            <TableHead align="right">Occupancy</TableHead>
            <TableHead align="right">Avg rent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead pinned="end" align="right">
              Units
            </TableHead>
            <TableHead pinned="end" align="right">
              Annual rent
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.slice(0, 16).map((a) => (
            <TableRow key={a.id}>
              <TableCell pinned className="whitespace-nowrap">
                {a.name}
              </TableCell>
              <TableCell className="whitespace-nowrap">{a.address}</TableCell>
              <TableCell className="whitespace-nowrap">{a.city}</TableCell>
              <TableCell className="whitespace-nowrap">{a.manager}</TableCell>
              <TableCell align="right" className="tabular-nums">
                {a.occupancy}%
              </TableCell>
              <TableCell align="right" className="tabular-nums">
                {money(a.rent)}
              </TableCell>
              <TableCell>
                <Badge size="xs" variant={statusColors[a.status]} label={a.status} />
              </TableCell>
              <TableCell pinned="end" align="right" className="tabular-nums">
                {a.units}
              </TableCell>
              <TableCell pinned="end" align="right" className="font-medium whitespace-nowrap tabular-nums">
                {money(a.units * a.rent * 12)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

/** `l` rows: a 32px photo with a title and subtitle. */
export const ImageCellsL: Story = {
  name: 'Image Cells (L)',
  render: () => (
    <Table size="l" className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead>Manager</TableHead>
          <TableHead align="right">Units</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.slice(0, 4).map((a) => (
          <TableRow key={a.id}>
            <TableCell>
              <TableCellContent media={<TableImage src={a.photo} placeholder="asset" />} title={a.name} subtitle={a.city} />
            </TableCell>
            <TableCell>
              <TableCellContent media={<Avatar size="m" name={a.manager} />} title={a.manager} subtitle="Property manager" />
            </TableCell>
            <TableCell align="right">{a.units}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

interface Node {
  id: string;
  name: string;
  type: string;
  units: number;
  rent: number;
  children?: Node[];
}

const tree: Node[] = [
  {
    id: 'p1',
    name: 'Sunbelt Multifamily Fund',
    type: 'Portfolio',
    units: 612,
    rent: 1480,
    children: [
      {
        id: 'a1',
        name: 'Harbor View',
        type: 'Asset',
        units: 248,
        rent: 1620,
        children: [
          { id: 'b1', name: 'Building A', type: 'Building', units: 124, rent: 1610 },
          { id: 'b2', name: 'Building B', type: 'Building', units: 124, rent: 1630 },
        ],
      },
      { id: 'a2', name: 'Maple Court', type: 'Asset', units: 186, rent: 1390 },
      { id: 'a3', name: 'Cedar Ridge', type: 'Asset', units: 178, rent: 1370 },
    ],
  },
  {
    id: 'p2',
    name: 'Mountain West Portfolio',
    type: 'Portfolio',
    units: 340,
    rent: 1550,
    children: [
      { id: 'a4', name: 'Willow Park', type: 'Asset', units: 160, rent: 1500 },
      { id: 'a5', name: 'Summit Place', type: 'Asset', units: 180, rent: 1600 },
    ],
  },
  { id: 'a6', name: 'Oak Hollow', type: 'Asset', units: 96, rent: 1290 },
];

/**
 * Nested rows in the first column: expand and collapse a portfolio → asset → building tree; each level indents.
 * Rows with nested rows show their name in medium weight.
 */
export const TreeRows: Story = {
  render: () => <TreeTable />,
};

function TreeTable() {
  const [open, setOpen] = useState<Set<string>>(new Set(['p1', 'a1']));
  const rows: ReactNode[] = [];
  const walk = (nodes: Node[], level: number) => {
    for (const n of nodes) {
      const expanded = n.children ? open.has(n.id) : undefined;
      rows.push(
        <TableRow key={n.id}>
          <TableCell
            level={level}
            expanded={expanded}
            onExpandedChange={(v) => {
              const next = new Set(open);
              if (v) next.add(n.id);
              else next.delete(n.id);
              setOpen(next);
            }}
          >
            {n.name}
          </TableCell>
          <TableCell>{n.type}</TableCell>
          <TableCell align="right">{n.units}</TableCell>
          <TableCell align="right">{money(n.rent)}</TableCell>
        </TableRow>,
      );
      if (n.children && expanded) walk(n.children, level + 1);
    }
  };
  walk(tree, 0);
  return (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead align="right">Units</TableHead>
          <TableHead align="right">Avg rent</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

/** Rows that open something on click get hover and pressed backgrounds; the selected row is `surface-accent`. */
export const ClickableRows: Story = {
  render: () => <ClickableTable />,
};

function ClickableTable() {
  const [selected, setSelected] = useState(2);
  return (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead>City</TableHead>
          <TableHead align="right">Units</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.slice(0, 5).map((a) => (
          <TableRow key={a.id} selected={a.id === selected} onClick={() => setSelected(a.id)}>
            <TableCell>
              <TableRowTrigger>{a.name}</TableRowTrigger>
            </TableCell>
            <TableCell>{a.city}</TableCell>
            <TableCell align="right">{a.units}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * Excluded rows (`excluded`) don't count: their text is disabled and struck through, and the total leaves them out.
 * Click a row to exclude or include it. Badges keep their colors; the line runs through their text too.
 */
export const ExcludedRows: Story = {
  render: () => <ExcludedTable />,
};

const ledgerLines = [
  { account: '40100.000', name: 'Gross potential rent', amount: 1_842_000 },
  { account: '40300.000', name: 'Loss to lease', amount: -36_400 },
  { account: '40650.000', name: 'Utility reimbursements', amount: 61_200 },
  { account: '40755.000', name: 'Lease termination fees', amount: 88_600, mark: 'Positive row' },
  { account: '41170.000', name: 'Parking/garage income', amount: 24_000 },
  { account: '46000.000', name: 'Insurance claims', amount: 51_000, mark: 'Negative row' },
];

function ExcludedTable() {
  const [excluded, setExcluded] = useState(new Set(['40755.000', '46000.000']));
  const toggle = (account: string) => {
    const next = new Set(excluded);
    if (!next.delete(account)) next.add(account);
    setExcluded(next);
  };
  const total = ledgerLines.filter((l) => !excluded.has(l.account)).reduce((a, l) => a + l.amount, 0);
  const amount = (n: number) => (n < 0 ? `(${money(-n)})` : money(n));
  return (
    <Table className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>General ledger</TableHead>
          <TableHead align="right">Budget 2027</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ledgerLines.map((l) => (
          <TableRow key={l.account} excluded={excluded.has(l.account)} onClick={() => toggle(l.account)}>
            <TableCell>
              <span className="flex items-center gap-s">
                <TableRowTrigger aria-pressed={excluded.has(l.account)} aria-label={`Exclude ${l.name}`}>
                  {l.account} · {l.name}
                </TableRowTrigger>
                {l.mark && <Badge size="xs" variant="discovery-muted" label={l.mark} />}
              </span>
            </TableCell>
            <TableCell align="right" className="tabular-nums">
              {amount(l.amount)}
            </TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell className="font-medium">Total income</TableCell>
          <TableCell align="right" className="font-medium tabular-nums">
            {amount(total)}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

/**
 * A search in the first column's header cell (`control`): a size `m` `Input` in place of the title. While nothing
 * matches, `empty` shows an `Empty` under the header, and the search stays to be changed. Try "zzz".
 */
export const HeaderSearch: Story = {
  render: () => <SearchTable />,
};

function SearchTable() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = assets.filter((a) => `${a.name} ${a.city}`.toLowerCase().includes(q));
  return (
    <Table
      containerClassName="max-h-height40"
      className="w-full"
      empty={
        shown.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon name="search" size={24} />
              </EmptyMedia>
              <EmptyTitle>No Assets Found</EmptyTitle>
              <EmptyDescription>No asset name or city matches the search.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      }
    >
      <TableHeader>
        <TableRow>
          <TableHead
            aria-label="Asset"
            control={
              <Input
                leadingIcon="search"
                placeholder="Search asset or city"
                aria-label="Search assets"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            }
          />
          <TableHead>City</TableHead>
          <TableHead align="right">Units</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shown.map((a) => (
          <TableRow key={a.id}>
            <TableCell>{a.name}</TableCell>
            <TableCell>{a.city}</TableCell>
            <TableCell align="right">{a.units}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * The container has no max height of its own: it fills its parent. Here a max height is specified
 * (`containerClassName="max-h-height40"`), so the body scrolls under the sticky header.
 */
export const MaxHeight: Story = {
  render: () => (
    <Table containerClassName="max-h-height40" className="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead>City</TableHead>
          <TableHead align="right">Units</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((a) => (
          <TableRow key={a.id}>
            <TableCell>{a.name}</TableCell>
            <TableCell>{a.city}</TableCell>
            <TableCell align="right">{a.units}</TableCell>
            <TableCell>
              <Badge size="xs" variant={statusColors[a.status]} label={a.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
