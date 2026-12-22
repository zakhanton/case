// Dashboard page header with filters (favorite, assets, legal entities, period) for the DashboardPage stories.
// The assets are the fictional mixed-use portfolio of realEstate.tsx; names and entities are made up.
import { useState, type ReactNode } from 'react';
import { Button, FavoriteButton, IconButton } from '../../components/Button';
import { FilterBadge, type FilterOption } from '../../components/FilterBadge';
import { PageHeader } from '../../components/Header';
import { PeriodPicker, resolvePeriod, type PeriodValue } from '../../components/PeriodPicker';
import { DashboardPage } from '../../templates/DashboardPage';
import { DashboardDataContext, useDashboardData } from './dashboardData';
import { PortalNavigation } from './navigation';
import { asOfPresets, exampleToday, exampleYesterday } from './realEstate';

interface PortfolioAsset {
  id: string;
  name: string;
  use: string;
  city: string;
  /** Usually one or two, rarely three. */
  entities: string[];
}

/** The 14 assets of the portfolio, each with the legal entities that own or run it. */
export const portfolioAssets: PortfolioAsset[] = [
  { id: 'riverside', name: 'Riverside Offices', use: 'Office', city: 'Hamburg', entities: ['Riverside Offices PropCo GmbH', 'Riverside Parking GmbH'] },
  {
    id: 'station',
    name: 'Station Square',
    use: 'Mixed use',
    city: 'Rotterdam',
    entities: ['Station Square B.V.', 'Station Square Retail B.V.', 'Station Square Hotel B.V.'],
  },
  { id: 'westbrook', name: 'Westbrook Plaza', use: 'Retail', city: 'Munich', entities: ['Westbrook Plaza GmbH & Co. KG'] },
  { id: 'maple', name: 'Maple Court Residences', use: 'Residential', city: 'Amsterdam', entities: ['Maple Court Residences B.V.'] },
  { id: 'linden', name: 'Linden Retail Park', use: 'Retail', city: 'Frankfurt', entities: ['Linden Retail Park GmbH', 'Linden Retail Park II GmbH'] },
  { id: 'northgate', name: 'Northgate Logistics', use: 'Logistics', city: 'Duisburg', entities: ['Northgate Logistics GmbH'] },
  { id: 'harbour', name: 'Harbour Point Offices', use: 'Office', city: 'Luxembourg', entities: ['Harbour Point S.à r.l.'] },
  { id: 'elm', name: 'Elm Park Apartments', use: 'Residential', city: 'Utrecht', entities: ['Elm Park Residential B.V.', 'Elm Park Parking B.V.'] },
  { id: 'kingsway', name: 'Kingsway Shopping Centre', use: 'Retail', city: 'Cologne', entities: ['Kingsway Retail GmbH'] },
  { id: 'canal', name: 'Canal Wharf Lofts', use: 'Residential', city: 'Amsterdam', entities: ['Canal Wharf B.V.'] },
  { id: 'southfield', name: 'Southfield Distribution Centre', use: 'Logistics', city: 'Venlo', entities: ['Southfield Logistics B.V.', 'Southfield Solar B.V.'] },
  { id: 'oakwood', name: 'Oakwood Business Park', use: 'Office', city: 'Düsseldorf', entities: ['Oakwood Business Park GmbH'] },
  { id: 'market', name: 'Market Hall Arcade', use: 'Retail', city: 'Vienna', entities: ['Market Hall GmbH & Co. KG'] },
  { id: 'brookside', name: 'Brookside Residences', use: 'Residential', city: 'Berlin', entities: ['Brookside Residences GmbH'] },
];

/** Asset options: name, then use type and city. */
export const assetOptions: FilterOption[] = portfolioAssets.map((a) => ({
  id: a.id,
  label: a.name,
  description: `${a.use} · ${a.city}`,
}));

/** Every legal entity with the asset it belongs to. */
const legalEntities = portfolioAssets.flatMap((a) =>
  a.entities.map((name, i) => ({ id: `${a.id}-${i}`, asset: a.id, option: { id: `${a.id}-${i}`, label: name, group: a.name } })),
);

/** Legal entity options of the selected assets, grouped by asset (the groups show once there are two or more). */
export function entityOptions(assets: string[]): FilterOption[] {
  return legalEntities.filter((e) => assets.includes(e.asset)).map((e) => e.option);
}

/**
 * Filter state of a dashboard. Legal entities depend on the assets: when assets change, the entities of the assets
 * still selected keep their choice, a newly selected asset brings all of its entities, and entities of assets no
 * longer selected drop out.
 */
export function useDashboardFilters(initialAssets: string[] = ['riverside']) {
  const [assets, setAssets] = useState(initialAssets);
  const [entities, setEntities] = useState(() => entityOptions(initialAssets).map((e) => e.id));
  const changeAssets = (next: string[]) => {
    const added = next.filter((a) => !assets.includes(a));
    setEntities((current) => [
      ...legalEntities.filter((e) => current.includes(e.id) && next.includes(e.asset)).map((e) => e.id),
      ...entityOptions(added).map((e) => e.id),
    ]);
    setAssets(next);
  };
  return { assets, setAssets: changeAssets, entities, setEntities };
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
  children?: ReactNode;
  /** Assets selected at the start. Default one asset, Riverside Offices. */
  initialAssets?: string[];
  /** Start with one header dropdown open. For previews. */
  open?: 'assets' | 'entities' | 'date';
  loading?: boolean;
  /** Start with the menu collapsed. */
  collapsed?: boolean;
}

/**
 * The Portfolio Overview dashboard: the page header with a favorite toggle and the filters (assets, legal entities,
 * date) after the title, then the rows. Every widget shows data as of the date in the header, in its own date
 * picker, until people pick another date for it; charts over a period also have their own period. A new selection in the
 * header loads new figures for a couple of seconds; until then every widget shows a skeleton in place of its values.
 */
export function PortfolioDashboard({ children, initialAssets, open, loading, collapsed }: PortfolioDashboardProps) {
  const [favorite, setFavorite] = useState(false);
  const filters = useDashboardFilters(initialAssets);
  const [date, setDate] = useState<PeriodValue>('yesterday');
  const end = resolvePeriod(date, asOfPresets)?.end;
  const figures = useDashboardData(
    selectedAssets(filters.assets, filters.entities),
    !end || end.getTime() === exampleYesterday.getTime() ? 'yesterday' : end.toDateString(),
  );
  const header = (
    <PageHeader
      title="Portfolio Overview"
      badges={
        <>
          <FavoriteButton favorite={favorite} onChange={setFavorite} />
          <FilterBadge
            label="Assets"
            icon="building"
            selection="switchable"
            options={assetOptions}
            value={filters.assets}
            onChange={filters.setAssets}
            allLabel="All assets"
            defaultOpen={open === 'assets'}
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
          <DateBadge value={date} onChange={setDate} defaultOpen={open === 'date'} />
        </>
      }
      actions={
        <>
          <Button leadingIcon="download">Export Report</Button>
          <IconButton icon="meatballs-menu" label="More" variant="outline" size="m" />
        </>
      }
    />
  );
  return (
    <DashboardPage
      navigation={<PortalNavigation defaultCollapsed={collapsed} />}
      header={header}
      date={end}
      loading={loading}
    >
      <DashboardDataContext.Provider value={figures}>{children}</DashboardDataContext.Provider>
    </DashboardPage>
  );
}

/** The dashboard date in the header: yesterday by default (the latest complete data), other "as of" presets or a custom day, shown as MM/DD/YYYY. */
function DateBadge({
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
