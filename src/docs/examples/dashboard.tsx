// Dashboard page header with filters (favorite, objects, legal entities, date) for the DashboardPage stories.
// The assets are the fictional residential portfolio of realEstate.tsx; names and entities are made up.
import { useMemo, useState, type ReactNode } from 'react';
import { FavoriteButton, IconButton } from '../../components/Button';
import { FilterBadge, type FilterKind, type FilterOption } from '../../components/FilterBadge';
import { PageHeader } from '../../components/Header';
import { ObjectFilters, type QuickFilterOption, type SavedFilterOption } from '../../components/ObjectFilters';
import { PeriodPicker, periodFromDate, resolvePeriod, type PeriodValue } from '../../components/PeriodPicker';
import { DashboardPage } from '../../templates/DashboardPage';
import { DashboardDataContext, assetMetrics, useDashboardData } from './dashboardData';
import { PortalNavigation } from './navigation';
import { asOfPresets, exampleToday, exampleYesterday } from './realEstate';

type AssetType = 'Multifamily' | 'Affordable' | 'Premium';

interface PortfolioAsset {
  id: string;
  name: string;
  type: AssetType;
  /** Residential with retail on the ground floor. */
  mixedUse?: boolean;
  city: string;
  state: string;
  /** Usually one or two, rarely three. */
  entities: string[];
}

/** The 14 assets of the portfolio, all residential and in the USA, each with the legal entities that own or run it. */
export const portfolioAssets: PortfolioAsset[] = [
  { id: 'riverside', name: 'Riverside Lofts', type: 'Premium', mixedUse: true, city: 'Austin', state: 'TX', entities: ['Riverside Lofts Owner LLC', 'Riverside Retail LLC'] },
  {
    id: 'station',
    name: 'Station Square',
    type: 'Multifamily',
    mixedUse: true,
    city: 'Denver',
    state: 'CO',
    entities: ['Station Square Owner LLC', 'Station Square Retail LLC', 'Station Square Parking LLC'],
  },
  { id: 'westbrook', name: 'Westbrook Apartments', type: 'Multifamily', city: 'Dallas', state: 'TX', entities: ['Westbrook Apartments LP'] },
  { id: 'maple', name: 'Maple Court', type: 'Affordable', city: 'Columbus', state: 'OH', entities: ['Maple Court Holdings LLC'] },
  { id: 'linden', name: 'Linden Terrace', type: 'Affordable', city: 'Charlotte', state: 'NC', entities: ['Linden Terrace Owner LLC', 'Linden Terrace II LLC'] },
  { id: 'northgate', name: 'Northgate Village', type: 'Multifamily', city: 'Phoenix', state: 'AZ', entities: ['Northgate Village LLC'] },
  { id: 'harbor', name: 'Harbor Point Residences', type: 'Premium', mixedUse: true, city: 'Tampa', state: 'FL', entities: ['Harbor Point Owner LLC', 'Harbor Point Retail LLC'] },
  { id: 'elm', name: 'Elm Park Apartments', type: 'Multifamily', city: 'Nashville', state: 'TN', entities: ['Elm Park Owner LLC', 'Elm Park Parking LLC'] },
  { id: 'kingsway', name: 'Kingsway Towers', type: 'Premium', city: 'Atlanta', state: 'GA', entities: ['Kingsway Towers LP'] },
  { id: 'canal', name: 'Canal Wharf Lofts', type: 'Premium', mixedUse: true, city: 'Richmond', state: 'VA', entities: ['Canal Wharf Owner LLC'] },
  { id: 'southfield', name: 'Southfield Commons', type: 'Affordable', city: 'San Antonio', state: 'TX', entities: ['Southfield Commons LP', 'Southfield Solar LLC'] },
  { id: 'oakwood', name: 'Oakwood Gardens', type: 'Multifamily', city: 'Raleigh', state: 'NC', entities: ['Oakwood Gardens LLC'] },
  { id: 'market', name: 'Market Street Flats', type: 'Multifamily', mixedUse: true, city: 'Philadelphia', state: 'PA', entities: ['Market Street Flats LLC'] },
  { id: 'brookside', name: 'Brookside Homes', type: 'Affordable', city: 'Kansas City', state: 'MO', entities: ['Brookside Homes LP'] },
];

interface AssetGroup {
  id: string;
  name: string;
  assets: string[];
  /** Segments can also include funds. */
  funds?: string[];
}

/** Funds include several assets. */
const portfolioFunds: AssetGroup[] = [
  { id: 'fund-sunbelt', name: 'Sunbelt Growth Fund', assets: ['westbrook', 'northgate', 'elm', 'oakwood'] },
  { id: 'fund-premium', name: 'Urban Premium Fund II', assets: ['riverside', 'harbor', 'kingsway', 'canal'] },
  { id: 'fund-affordable', name: 'Affordable Housing Fund', assets: ['maple', 'linden', 'southfield', 'brookside'] },
];

/** Segments include assets, funds or both. */
const portfolioSegments: AssetGroup[] = [
  { id: 'segment-texas', name: 'Texas', assets: ['riverside', 'westbrook', 'southfield'] },
  { id: 'segment-mixed', name: 'Mixed Use', assets: ['riverside', 'station', 'harbor', 'canal', 'market'] },
  { id: 'segment-stabilized', name: 'Stabilized Portfolio', assets: ['station', 'market'], funds: ['fund-sunbelt'] },
  { id: 'segment-institutional', name: 'Institutional Partners', assets: [], funds: ['fund-sunbelt', 'fund-premium'] },
];

const counted = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** The kinds of objects: tabs, order and leading icons of the Objects filter. */
export const objectKinds: FilterKind[] = [
  { value: 'asset', label: 'Assets', icon: 'building', allLabel: 'All assets' },
  { value: 'fund', label: 'Funds', icon: 'bubble', allLabel: 'All funds' },
  { value: 'segment', label: 'Segments', icon: 'pie-chart', allLabel: 'All segments' },
];

/** The states of assets, each once: "AZ, NC, TN, TX". */
const statesOf = (assets: string[]) =>
  [...new Set(portfolioAssets.filter((a) => assets.includes(a.id)).map((a) => a.state))].sort().join(', ');

const assetContents = (ids: string[]) => ({
  icon: 'building' as const,
  label: 'Assets',
  names: portfolioAssets.filter((a) => ids.includes(a.id)).map((a) => a.name),
});
const fundContents = (ids: string[]) => ({
  icon: 'bubble' as const,
  label: 'Funds',
  names: portfolioFunds.filter((f) => ids.includes(f.id)).map((f) => f.name),
});

/** Every object: assets with their type, city and legal entities; funds and segments with their states and what they include. */
export const objectOptions: FilterOption[] = [
  ...portfolioAssets.map((a) => ({
    id: a.id,
    kind: 'asset',
    label: a.name,
    description: `${a.type}${a.mixedUse ? ', mixed use' : ''} · ${a.city}, ${a.state}`,
    contents: [{ icon: 'group-share' as const, label: 'Legal entities', names: a.entities }],
  })),
  ...portfolioFunds.map((f) => ({
    id: f.id,
    kind: 'fund',
    label: f.name,
    description: statesOf(f.assets),
    contents: [assetContents(f.assets)],
  })),
  ...portfolioSegments.map((s) => ({
    id: s.id,
    kind: 'segment',
    label: s.name,
    description: statesOf(assetsOf([s.id])),
    contents: [assetContents(s.assets), fundContents(s.funds ?? [])].filter((c) => c.names.length > 0),
  })),
];

/** The assets of a selection of objects, each once, in portfolio order. */
export function assetsOf(objects: string[]) {
  const ids = new Set(objects);
  for (const s of portfolioSegments) if (ids.has(s.id)) [...s.assets, ...(s.funds ?? [])].forEach((id) => ids.add(id));
  for (const f of portfolioFunds) if (ids.has(f.id)) f.assets.forEach((id) => ids.add(id));
  return portfolioAssets.filter((a) => ids.has(a.id)).map((a) => a.id);
}

/** Every legal entity with the asset it belongs to. */
const legalEntities = portfolioAssets.flatMap((a) =>
  a.entities.map((name, i) => ({ id: `${a.id}-${i}`, asset: a.id, option: { id: `${a.id}-${i}`, label: name, group: a.name } })),
);

/** Legal entity options of the selected assets, grouped by asset (the groups show once there are two or more). */
export function entityOptions(assets: string[]): FilterOption[] {
  return legalEntities.filter((e) => assets.includes(e.asset)).map((e) => e.option);
}

type AssetFigures = PortfolioAsset & ReturnType<typeof assetMetrics>;

/** What the header selects: objects (assets, funds, segments) and legal entities of their assets. */
interface Selection {
  objects: string[];
  entities: string[];
}

interface PortfolioSavedFilter {
  id: string;
  name: string;
  /** Conditions on formulas, variables and asset properties, applied one after the other: each keeps some assets. */
  conditions: ((assets: AssetFigures[]) => AssetFigures[])[];
  /** Without conditions: the saved objects and legal entities. */
  saved?: Selection;
}

const highest = (key: 'noi' | 'occupancy' | 'arrears', count: number) => (assets: AssetFigures[]) =>
  [...assets].sort((a, b) => b[key] - a[key]).slice(0, count);
const lowest = (key: 'noi' | 'occupancy' | 'arrears', count: number) => (assets: AssetFigures[]) =>
  [...assets].sort((a, b) => a[key] - b[key]).slice(0, count);

/** The saved filters of the example. */
const savedFilters: PortfolioSavedFilter[] = [
  { id: 'bottom-occupancy', name: 'Bottom 5 Occupancy', conditions: [lowest('occupancy', 5)] },
  {
    id: 'top-noi',
    name: 'NOI Top Performers',
    // Net operating income at or above budget, then the 5 highest.
    conditions: [(assets) => assets.filter((a) => a.noiVsBudget >= 0), highest('noi', 5)],
  },
  { id: 'top-arrears', name: 'Top 3 Rent Arrears', conditions: [highest('arrears', 3)] },
  {
    id: 'weak-affordable',
    name: 'Underperforming Affordable',
    conditions: [(assets) => assets.filter((a) => a.type === 'Affordable'), (assets) => assets.filter((a) => a.occupancy < 94)],
  },
  {
    id: 'texas',
    name: 'Texas Without Retail',
    conditions: [],
    // Without Riverside Retail LLC.
    saved: { objects: ['riverside', 'westbrook', 'southfield'], entities: ['riverside-0', 'westbrook-0', 'southfield-0', 'southfield-1'] },
  },
  {
    id: 'sunbelt-denver',
    name: 'Sunbelt and Denver',
    conditions: [],
    saved: {
      objects: ['station', 'fund-sunbelt'],
      entities: ['station-0', 'station-1', 'station-2', 'westbrook-0', 'northgate-0', 'elm-0', 'elm-1', 'oakwood-0'],
    },
  },
];

/** The filters people use most often, as the "Quick Filters" group. */
const quickFilters: QuickFilterOption[] = [
  { id: 'state', name: 'State' },
  { id: 'city', name: 'City' },
  { id: 'class', name: 'Class' },
  { id: 'occupancy', name: 'Occupancy' },
  { id: 'unit-count', name: 'Unit Count' },
  { id: 'noi', name: 'NOI' },
];

/** What a saved filter selects on a date: its saved set, or, as objects, the assets that meet its conditions with all their legal entities. */
function savedFilterSelection(filter: PortfolioSavedFilter, date: string): Selection {
  if (filter.saved) return filter.saved;
  const figures = portfolioAssets.map((a) => ({ ...a, ...assetMetrics(a.id, date) }));
  const met = filter.conditions.reduce((assets, condition) => condition(assets), figures).map((a) => a.id);
  // Portfolio order, as in the asset list.
  const assets = portfolioAssets.filter((a) => met.includes(a.id)).map((a) => a.id);
  return { objects: assets, entities: entityOptions(assets).map((e) => e.id) };
}

const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** The dashboard date as text for the example figures; yesterday, the default, is their base case. */
const dateKey = (value: PeriodValue) => {
  const end = resolvePeriod(value, asOfPresets)?.end;
  return !end || end.getTime() === exampleYesterday.getTime() ? 'yesterday' : end.toDateString();
};

/**
 * Filter state of a dashboard. The selected objects (assets, funds, segments) stand for their assets, and legal
 * entities depend on those: when the assets change, the entities of the assets
 * still selected keep their choice, a newly selected asset brings all of its entities, and entities of assets no
 * longer selected drop out.
 *
 * A saved filter sets both. It stays applied until objects or legal entities are changed by hand; a new dashboard date
 * checks its conditions again.
 */
export function useDashboardFilters(
  initialObjects: string[] = ['riverside'],
  initialSavedFilter: string | null = null,
  initialDate: PeriodValue = 'yesterday',
) {
  const initial = savedFilters.find((f) => f.id === initialSavedFilter);
  const [selection, setSelection] = useState<Selection>(() =>
    initial
      ? savedFilterSelection(initial, 'yesterday')
      : { objects: initialObjects, entities: entityOptions(assetsOf(initialObjects)).map((e) => e.id) },
  );
  const [savedFilter, setSavedFilter] = useState(initial?.id ?? null);
  const [date, setDateValue] = useState<PeriodValue>(initialDate);
  const { objects, entities } = selection;
  const assets = assetsOf(objects);

  const setObjects = (nextObjects: string[]) => {
    if (sameIds(nextObjects, objects)) return;
    const next = assetsOf(nextObjects);
    const added = next.filter((a) => !assets.includes(a));
    setSelection({
      objects: nextObjects,
      entities: [
        ...legalEntities.filter((e) => entities.includes(e.id) && next.includes(e.asset)).map((e) => e.id),
        ...entityOptions(added).map((e) => e.id),
      ],
    });
    setSavedFilter(null);
  };
  const setEntities = (next: string[]) => {
    if (sameIds(next, entities)) return;
    setSelection({ objects, entities: next });
    setSavedFilter(null);
  };
  const applySavedFilter = (id: string | null, on = dateKey(date)) => {
    const filter = savedFilters.find((f) => f.id === id);
    const next = filter && savedFilterSelection(filter, on);
    // Nothing meets the conditions: the selection stays, without the filter.
    if (next?.objects.length) setSelection(next);
    setSavedFilter(next?.objects.length ? id : null);
  };
  const setDate = (value: PeriodValue) => {
    setDateValue(value);
    if (savedFilter) applySavedFilter(savedFilter, dateKey(value));
  };

  const day = dateKey(date);
  const options = useMemo(
    () =>
      savedFilters.map((f): SavedFilterOption => {
        const count = assetsOf(savedFilterSelection(f, day).objects).length;
        return {
          id: f.id,
          name: f.name,
          conditions: f.conditions.length,
          selection: counted(count, 'asset'),
          disabled: count === 0,
        };
      }),
    [day],
  );
  return { objects, setObjects, assets, entities, setEntities, date, setDate, day, savedFilter, applySavedFilter, savedFilters: options };
}

/** The selected assets with the part of each that its selected legal entities hold: 80% the main one, the rest evenly. */
function selectedAssets(assets: string[], entities: string[]) {
  return portfolioAssets
    .filter((a) => assets.includes(a.id))
    .map((a) => {
      const others = a.entities.length - 1;
      const shares = a.entities.map((_, i) => (others === 0 ? 1 : i === 0 ? 0.8 : 0.2 / others));
      const share = shares.reduce((sum, s, i) => (entities.includes(`${a.id}-${i}`) ? sum + s : sum), 0);
      return { id: a.id, name: a.name, share };
    })
    .filter((a) => a.share > 0);
}

export interface PortfolioDashboardProps {
  /** `DashboardRow`s. Widget date pickers in them follow the date in the header. */
  children?: ReactNode | ((selection: { objects: string[]; loading: boolean }) => ReactNode);
  /** Date at the start: the day an alert was triggered on. Default yesterday. */
  initialDate?: Date;
  /** Objects selected at the start. Default one asset, Riverside Lofts. */
  initialObjects?: string[];
  /** Start with one header dropdown open. For previews. */
  open?: 'objects' | 'entities' | 'date' | 'object-filters';
  /** Id of the saved filter applied at the start. Default none. */
  initialSavedFilter?: string;
  loading?: boolean;
  /** Start with the menu collapsed. */
  collapsed?: boolean;
  /** Name of the dashboard. Default "Portfolio Overview". */
  title?: string;
  /** Opened from another page: its name, and where its back button goes. */
  backTitle?: string;
  onBack?: () => void;
  /** The menu. Default: the portal's menu on its own. */
  navigation?: ReactNode;
  /** An `Alert` above the rows (`DashboardPage` `alert`). */
  alert?: ReactNode;
}

/**
 * The Portfolio Overview dashboard: the page header with a favorite toggle and the filters (objects, legal entities,
 * date) after the title and the object filters on the right, then the rows. Every widget shows data as of the date in the header, in its own date
 * picker, until people pick another date for it; charts over a period also have their own period. A new selection in the
 * header loads new figures for a couple of seconds; until then every widget shows a skeleton in place of its values.
 */
export function PortfolioDashboard({
  children,
  initialObjects,
  initialDate,
  initialSavedFilter,
  open,
  loading,
  collapsed,
  title = 'Portfolio Overview',
  backTitle,
  onBack,
  navigation,
  alert,
}: PortfolioDashboardProps) {
  const [favorite, setFavorite] = useState(false);
  const [favoriteObjects, setFavoriteObjects] = useState(['riverside', 'harbor', 'elm', 'fund-sunbelt', 'segment-texas']);
  const filters = useDashboardFilters(
    initialObjects,
    initialSavedFilter,
    initialDate && periodFromDate(initialDate, asOfPresets),
  );
  const figures = useDashboardData(selectedAssets(filters.assets, filters.entities), filters.day);
  const header = (
    <PageHeader
      title={title}
      backTitle={backTitle}
      onBack={onBack}
      badges={
        <>
          <FavoriteButton favorite={favorite} onChange={setFavorite} />
          <FilterBadge
            label="Objects"
            icon="3d-box"
            selection="switchable"
            options={objectOptions}
            kinds={objectKinds}
            favorites={favoriteObjects}
            onFavoritesChange={setFavoriteObjects}
            value={filters.objects}
            onChange={filters.setObjects}
            // Shows the action only: the saving flow is not specified yet.
            onSaveAsFilter={() => {}}
            onSaveAsSegment={() => {}}
            defaultOpen={open === 'objects'}
          />
          <FilterBadge
            label="Legal Entities"
            icon="group-share"
            badgeText="count"
            options={entityOptions(filters.assets)}
            value={filters.entities}
            onChange={filters.setEntities}
            allLabel="All legal entities"
            defaultOpen={open === 'entities'}
          />
          <DateBadge value={filters.date} onChange={filters.setDate} defaultOpen={open === 'date'} />
        </>
      }
      actions={
        <>
          <ObjectFilters
            savedFilters={filters.savedFilters}
            // Shows the list only: how each one picks its values is not specified yet.
            quickFilters={quickFilters}
            value={filters.savedFilter}
            onChange={filters.applySavedFilter}
            defaultOpen={open === 'object-filters'}
          />
          <IconButton icon="meatballs-menu" label="More" variant="outline" size="m" />
        </>
      }
    />
  );
  return (
    <DashboardPage
      navigation={navigation ?? <PortalNavigation defaultCollapsed={collapsed} />}
      header={header}
      alert={alert}
      date={resolvePeriod(filters.date, asOfPresets)?.end}
      loading={loading}
    >
      <DashboardDataContext.Provider value={figures}>
        {typeof children === 'function' ? children({ objects: filters.objects, loading: figures.loading }) : children}
      </DashboardDataContext.Provider>
    </DashboardPage>
  );
}

/** The dashboard date in the header: yesterday by default (the latest complete data), other "as of" presets or a custom day, shown as MM/DD/YYYY. */
export function DateBadge({
  value,
  onChange,
  defaultOpen,
}: {
  value: PeriodValue;
  onChange: (value: PeriodValue) => void;
  defaultOpen?: boolean;
}) {
  return (
    <PeriodPicker
      variant="badge"
      selection="single"
      unit="day"
      label="Dashboard date"
      presets={asOfPresets}
      value={value}
      onChange={onChange}
      max={exampleYesterday}
      today={exampleToday}
      defaultOpen={defaultOpen}
    />
  );
}
