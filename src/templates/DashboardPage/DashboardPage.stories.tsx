import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { PortfolioDashboard } from '../../docs/examples/dashboard';
import { DashboardChart, DashboardKpi, DashboardStatement } from '../../docs/examples/dashboardData';
import { AsOfDate } from '../../docs/examples/realEstate';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { KpiCard } from '../../components/KpiCard';
import { DashboardGrid, DashboardItem, DashboardPage, DashboardRow } from './DashboardPage';
import spec from './DashboardPage.spec.md?raw';

const rows = (
  <>
    {/* Different settings: the plain card stretches to the height of the one with a trend and a target. */}
    <DashboardRow>
      <DashboardKpi metric="noi" />
      <DashboardKpi metric="occupancy" />
      <DashboardKpi metric="arrears" />
    </DashboardRow>
    <DashboardRow>
      <DashboardItem width="two-thirds">
        <DashboardChart metric="noi" title="Net Operating Income" date="yesterday" period="segmented" />
      </DashboardItem>
      <DashboardChart metric="rentByType" title="Rent by Asset Type" date="yesterday" />
    </DashboardRow>
    <DashboardRow>
      <DashboardChart metric="leaseExpiry" title="Lease Expiry Profile" date="yesterday" />
      <DashboardChart metric="opex" title="Operating Expenses" date="yesterday" period="dropdown" />
      <DashboardChart metric="arrears" title="Rent Arrears by Age" date="month-end" />
    </DashboardRow>
    <DashboardRow>
      <DashboardChart metric="occupancy" title="Occupancy" date="yesterday" period="segmented" />
      <DashboardChart metric="griEgi" title="Gross and Effective Income" date="yesterday" period="segmented" />
    </DashboardRow>
    <DashboardRow>
      <DashboardStatement />
    </DashboardRow>
  </>
);

const meta = {
  title: 'Templates/DashboardPage',
  component: DashboardPage,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null },
  render: () => <PortfolioDashboard>{rows}</PortfolioDashboard>,
} satisfies Meta<typeof DashboardPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A portfolio dashboard with every row shape: three KPI cards (thirds), a two-thirds chart next to a one-third chart,
 * three charts, two halves, and a full-width table widget. Items in a row have the same height. Collapse the menu:
 * on a 1280px screen the content area passes 1024px and the grid goes from 2 to 3 columns.
 *
 * The header: a favorite toggle, then the filters: one object (the asset Riverside Lofts), its legal entities, and the
 * dashboard date (yesterday, 12/14/2026, the latest complete data). Change the date: every widget's date follows it; period charts also keep their own period.
 */
export const Default: Story = {};

/** The same dashboard with the menu collapsed: more room for the content area, so more columns at the same screen width. */
export const CollapsedNavigation: Story = {
  render: () => <PortfolioDashboard collapsed>{rows}</PortfolioDashboard>,
};

/**
 * Objects filter open: assets, funds and segments, one at a time by default (a click picks it and closes the list). The
 * tabs show all objects, one kind, or the favorites; every kind has its icon. Badges count what is inside, with the names
 * in the tooltip: legal entities of an asset, assets of a fund, assets and funds of a segment. Every item has a star.
 * Favorites are at the top, then assets, funds and segments, each alphabetically. Turn on "Select multiple" for
 * checkboxes; changes wait for Apply in the floating footer, which stays while 2 or more objects are selected, to save them as a
 * filter or a segment. The badge then shows "3 assets", "2 funds" or, for several kinds, "3 objects". After a new
 * selection every widget shows a skeleton in place of its values for a couple of seconds, then the figures of the
 * selected objects' assets.
 */
export const Objects: Story = {
  render: () => <PortfolioDashboard open="objects">{rows}</PortfolioDashboard>,
};

/** A fund and an asset selected: the badge counts objects, the legal entities are those of all their assets. */
export const SeveralObjects: Story = {
  name: 'Several Objects',
  render: () => <PortfolioDashboard initialObjects={['station', 'fund-sunbelt']}>{rows}</PortfolioDashboard>,
};

/**
 * Several assets: the legal entity list depends on them and is grouped by asset. Entities of an asset picked later
 * come in selected; entities of an asset taken out drop out. The badge counts them, selected of available ("7 of 7").
 */
export const LegalEntityFilter: Story = {
  name: 'Legal Entity Filter',
  render: () => (
    <PortfolioDashboard open="entities" initialObjects={['riverside', 'station', 'linden']}>
      {rows}
    </PortfolioDashboard>
  ),
};

/**
 * Object filters open: the saved filters, then the quick filters (the most often used ones). "Bottom 5 Occupancy" is applied: the object badge shows its 5 assets and the legal entity badge
 * their entities. Pick another saved filter: both badges and every widget follow. Change the objects or legal entities by
 * hand: the filter is no longer applied and the button says "Filter" again.
 */
export const ObjectFilters: Story = {
  name: 'Object Filters',
  render: () => (
    <PortfolioDashboard open="object-filters" initialSavedFilter="bottom-occupancy">
      {rows}
    </PortfolioDashboard>
  ),
};

/**
 * Dashboard date open: one day (yesterday by default, "End of last month"…, or a custom day; shown as MM/DD/YYYY), never a period. Every widget
 * shows data as of it in its own date picker and can get its own date (to explore values on other dates) until the
 * dashboard date changes again. Charts over a period (NOI, occupancy, opex, GRI/EGI) also have a period picker.
 */
export const DateFilter: Story = {
  name: 'Date Filter',
  render: () => <PortfolioDashboard open="date">{rows}</PortfolioDashboard>,
};

/** Opened to review a triggered alert: it is above the rows, and the KPI card of the same formula is marked. */
export const WithAlert: Story = {
  render: () => (
    <PortfolioDashboard
      backTitle="Alert Station"
      initialObjects={['oakwood']}
      alert={
        <Alert
          variant="danger"
          title="Low occupancy, Oakwood Gardens"
          description="Current physical occupancy is 88.9%, below 90% since 12/04/2026."
          actions={
            <>
              <Button size="s" variant="primary">
                Mark as Reviewed
              </Button>
              <Button size="s">Edit Alert</Button>
            </>
          }
        />
      }
    >
      <DashboardRow>
        <KpiCard
          label="Current physical occupancy"
          info="Occupied units as a share of all units."
          date={<AsOfDate align="end" />}
          value="88.9%"
          alert={{ label: 'Critical below 90%', level: 'critical' }}
          delta={{ value: '−1.4 pp', direction: 'down', good: false }}
          comparison="vs last month"
        />
        <DashboardKpi metric="noi" />
        <DashboardKpi metric="arrears" />
      </DashboardRow>
      <DashboardRow>
        <DashboardItem width="two-thirds">
          <DashboardChart metric="noi" title="Net Operating Income" date="yesterday" period="segmented" />
        </DashboardItem>
        <DashboardChart metric="leaseExpiry" title="Lease Expiry Profile" date="yesterday" />
      </DashboardRow>
      <DashboardRow>
        <DashboardStatement />
      </DashboardRow>
    </PortfolioDashboard>
  ),
};

/** The grid alone in a box you can resize (drag its bottom-right corner): the label shows its width and column count. */
function ResizableGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const columns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
  return (
    <div className="flex h-full flex-col gap-l overflow-auto bg-surface p-xxl">
      <span className="text-body-s text-on-surface-muted">
        Grid width {width}px · {columns} {columns === 1 ? 'column' : 'columns'} (1 below 768, 2 from 768, 3 from 1024)
      </span>
      <div className="max-w-full min-w-width15 resize-x overflow-hidden rounded-xl border border-dashed border-line p-xxl">
        <div ref={ref}>
          <DashboardGrid>{rows}</DashboardGrid>
        </div>
      </div>
    </div>
  );
}

/**
 * Breakpoints: the grid alone in a resizable box. Narrow it to see each row rearrange inside itself: on 2 columns
 * items pair up and a row of three becomes a pair and one full-width item; on 1 column every item takes the whole line.
 */
export const Breakpoints: Story = {
  render: () => <ResizableGrid />,
};

/** First load, before the widgets are known: a `DashboardPageSkeleton` (KPI row and chart row) in the same grid, so nothing moves when the data arrives. */
export const Loading: Story = {
  render: () => <PortfolioDashboard loading />,
};

/**
 * Phone (384px): the menu is a drawer behind the menu button, the page header stacks (favorite and filters on the
 * second line, wrapping), and every widget takes the whole width (1 column), in row order. Filter dropdowns stay on
 * the screen.
 */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/** Tablet in portrait (768px): the menu is a drawer, so the content area keeps the whole width: 2 columns. */
export const Tablet: Story = {
  decorators: [deviceFrame('tablet')],
};
