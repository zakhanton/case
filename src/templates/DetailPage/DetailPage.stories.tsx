import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { PortalNavigation } from '../../docs/examples/navigation';
import {
  BudgetReviewHeader,
  BudgetThreadsPanel,
  LineThreadPanel,
  UnitsWidget,
  ValidatorWidget,
  VersionsComparisonWidget,
  boardActions,
  budgetThreads,
  reviewInfo,
  versionAnalysisRows,
} from '../../docs/examples/budgetReview';
import { RawDataFooter, RawDataWidget, useRawData } from '../../docs/examples/rawData';
import type { BudgetStatus } from '../../docs/examples/budgetReview';
import { TabsTrigger } from '../../components/Tabs';
import { DetailBoard, DetailPage } from './DetailPage';
import spec from './DetailPage.spec.md?raw';

/** What the side panel shows: every thread of the budget, or the thread of one line. */
type Panel = { kind: 'threads' } | { kind: 'thread'; line: string } | null;

/**
 * A budget in review, working: switch boards, open Threads, open a line's thread from its comment badge (or Start
 * Thread on hover), resolve it, send a comment.
 */
function BudgetReviewPage({
  defaultBoard = 'comparison',
  defaultPanel = null,
  collapsed = false,
  loading = false,
  statusOpen = false,
  onStatusChange,
}: {
  defaultBoard?: string;
  defaultPanel?: Panel;
  collapsed?: boolean;
  loading?: boolean;
  statusOpen?: boolean;
  onStatusChange?: (status: BudgetStatus) => void;
}) {
  const [panel, setPanel] = useState<Panel>(defaultPanel);
  const [threads, setThreads] = useState(budgetThreads);
  const openThread = (line: string) => setPanel({ kind: 'thread', line });
  const close = () => setPanel(null);
  return (
    <DetailPage
      navigation={<PortalNavigation defaultCollapsed={collapsed} />}
      header={
        <BudgetReviewHeader
          threadsOpen={panel?.kind === 'threads'}
          openThreads={threads.filter((t) => !t.resolved).length}
          onThreads={() => setPanel((p) => (p?.kind === 'threads' ? null : { kind: 'threads' }))}
          statusOpen={statusOpen}
          onStatusChange={onStatusChange}
        />
      }
      boards={
        <>
          <TabsTrigger value="validator">Validator</TabsTrigger>
          <TabsTrigger value="analysis">Version Analysis</TabsTrigger>
          <TabsTrigger value="comparison">Versions Comparison</TabsTrigger>
          <TabsTrigger value="units">Total Units</TabsTrigger>
        </>
      }
      defaultValue={defaultBoard}
      boardActions={boardActions}
      boardInfo={reviewInfo}
      loading={loading}
      panel={
        panel &&
        (panel.kind === 'threads' ? (
          <BudgetThreadsPanel threads={threads} onOpen={openThread} onClose={close} />
        ) : (
          <LineThreadPanel
            line={panel.line}
            threads={threads}
            onClose={close}
            onResolve={(line) => setThreads((all) => all.map((t) => (t.line === line ? { ...t, resolved: true } : t)))}
          />
        ))
      }
    >
      <DetailBoard value="validator">
        <ValidatorWidget />
      </DetailBoard>
      <DetailBoard value="analysis" layout="dashboard">
        {versionAnalysisRows}
      </DetailBoard>
      <DetailBoard value="comparison">
        <VersionsComparisonWidget
          threads={threads}
          activeLine={panel?.kind === 'thread' ? panel.line : undefined}
          onOpenThread={openThread}
        />
      </DetailBoard>
      <DetailBoard value="units">
        <UnitsWidget />
      </DetailBoard>
    </DetailPage>
  );
}

/**
 * The same budget in Draft: one board, the raw data widget filling the page. Select rows (or a category) and the
 * floating footer offers Exclude Globally, Negative Row, Positive Row and Reset.
 */
function BudgetDraftPage({
  onStatusChange,
  defaultSelected,
  collapsed = false,
}: {
  onStatusChange?: (status: BudgetStatus) => void;
  defaultSelected?: string[];
  collapsed?: boolean;
}) {
  const state = useRawData(defaultSelected);
  return (
    <DetailPage
      navigation={<PortalNavigation defaultCollapsed={collapsed} />}
      header={<BudgetReviewHeader status="Draft" onStatusChange={onStatusChange} />}
      footer={<RawDataFooter state={state} />}
    >
      <DetailBoard>
        <RawDataWidget state={state} />
      </DetailBoard>
    </DetailPage>
  );
}

/** A budget page: Draft shows the raw data, Review the boards. The status badge switches between them. */
function BudgetPage({
  defaultStatus = 'Review',
  defaultSelected,
  ...review
}: Parameters<typeof BudgetReviewPage>[0] & { defaultStatus?: BudgetStatus; defaultSelected?: string[] }) {
  const [status, setStatus] = useState<BudgetStatus>(defaultStatus);
  return status === 'Draft' ? (
    <BudgetDraftPage onStatusChange={setStatus} defaultSelected={defaultSelected} collapsed={review.collapsed} />
  ) : (
    <BudgetReviewPage {...review} onStatusChange={setStatus} />
  );
}

const meta = {
  title: 'Templates/DetailPage',
  component: DetailPage,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null },
  render: () => <BudgetPage />,
} satisfies Meta<typeof DetailPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Budget review (Operational budgets > Internal · 2027 > Willow Creek Apartments): back button, the budget's boards
 * as tabs, and the Versions Comparison board: one table widget that fills the page, with account groups in tree rows,
 * two years of actuals and every budget version as column groups. Lines with a thread show a comment badge.
 */
export const Default: Story = {};

/**
 * Threads open: every thread of the budget in the side panel. From `xl` (1280px) the page narrows to make room, so no
 * column hides under the panel, and the panel has a stroke and no shadow; on smaller screens it lies over the page,
 * with its shadow and the stroke. Open a thread to read and answer it.
 */
export const Threads: Story = {
  render: () => <BudgetPage collapsed defaultPanel={{ kind: 'threads' }} />,
};

/** One line's thread open from its comment badge: its row is selected while the thread shows. */
export const LineThread: Story = {
  render: () => <BudgetPage collapsed defaultPanel={{ kind: 'thread', line: '41170.000' }} />,
};

/**
 * Status: the status badge has a trailing arrow and opens a dropdown of the statuses with their descriptions: Draft
 * (edit raw data, mark rows as negative or positive, exclude and include general ledgers) and Review (review with
 * widgets, threads, export for the PMC). The current status is selected; picking Draft opens the raw data.
 */
export const StatusSwitch: Story = {
  render: () => <BudgetPage statusOpen />,
};

/**
 * Draft: the raw data of the budget, every GL of the client's file by month, in one widget that fills the page (no
 * boards). "Raw Data" title, the "T12 actuals" and "Financial categories" switches and the Rows filter in the header,
 * the search in the pinned column's header cell. Excluded rows are struck through; marked rows show a "Negative row"
 * or "Positive row" badge and their values with that sign. Select rows for the floating footer. Switch to Review with
 * the status badge.
 */
export const RawData: Story = {
  render: () => <BudgetPage defaultStatus="Draft" collapsed />,
};

/** Draft with a row selected: the floating footer shows Exclude Globally, Negative Row, Positive Row, and Reset under More. */
export const RawDataSelection: Story = {
  render: () => <BudgetPage defaultStatus="Draft" collapsed defaultSelected={['40755.000']} />,
};

/**
 * A board with several widgets (`layout="dashboard"`): KPI cards and charts on the dashboard grid. The board scrolls
 * under the board bar, which stays.
 */
export const DashboardBoard: Story = {
  render: () => <BudgetPage defaultBoard="analysis" />,
};

/** Loading: page header and board bar are there; the board shows a `DetailPageSkeleton` (a table widget). */
export const Loading: Story = {
  render: () => <BudgetPage loading />,
};

/** One board: no board bar; the widget fills the page under the header. */
export const SingleBoard: Story = {
  render: () => (
    <DetailPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={<BudgetReviewHeader openThreads={budgetThreads.filter((t) => !t.resolved).length} />}
    >
      <DetailBoard>
        <VersionsComparisonWidget />
      </DetailBoard>
    </DetailPage>
  ),
};

/**
 * Phone (384px): menu button in place of the logo, the header stacks, the board tabs scroll sideways with Board
 * Settings next to them and the review information under them; the table scrolls sideways under its pinned column.
 */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/** Phone with a thread open: the panel lies over the page, `xxl` from its edges. */
export const MobileThread: Story = {
  decorators: [deviceFrame('phone')],
  render: () => <BudgetPage defaultPanel={{ kind: 'thread', line: '46000.000' }} />,
};

/**
 * Phone, Draft: the switches and the Rows filter move to a line of their own under the widget title; the search
 * stays in the pinned column's header cell, which keeps at most half the table's width.
 */
export const MobileRawData: Story = {
  decorators: [deviceFrame('phone')],
  render: () => <BudgetPage defaultStatus="Draft" />,
};

/** Tablet in portrait (768px): the menu is a drawer; Threads lies over the page. */
export const Tablet: Story = {
  decorators: [deviceFrame('tablet')],
  render: () => <BudgetPage defaultPanel={{ kind: 'threads' }} />,
};
