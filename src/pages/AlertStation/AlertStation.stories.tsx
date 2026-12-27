import type { Meta, StoryObj } from '@storybook/react-vite';
import { deviceFrame } from '../../docs/deviceFrame';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { AlertStation } from './AlertStation';
import { sampleAlerts } from './alerts';
import spec from './AlertStation.spec.md?raw';

const meta = {
  title: 'Pages/AlertStation',
  component: AlertStation,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
} satisfies Meta<typeof AlertStation>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The whole flow, working. Start here: open a row to see the alert next to the page, or pick a dashboard in the
 * Review In column; Manage Alerts and New Alert open the setup; the Inbox in the menu has the notifications. A new or
 * changed alert is checked right away, so the counts, the table and the Inbox follow.
 */
export const Default: Story = {};

/** A row opens the alert next to the page: the value and the threshold, 12 months with the limits, its dashboards. */
export const TriggeredAlert: Story = {
  args: { defaultView: { page: 'station', alert: 'occupancy/oakwood' }, collapsed: true },
};

/** The Inbox: a panel beside the menu, unread notifications first. */
export const Inbox: Story = { args: { defaultInbox: true } };

/** A notification asks in which of the alert's dashboards to review it; the Alert Station is always the last choice. */
export const InboxReviewIn: Story = { args: { defaultInbox: 'occupancy/harbor' } };

/** Nobody has notified this person yet. */
export const InboxEmpty: Story = { args: { defaultInbox: true, notifications: 'none' } };

/**
 * The alert opened in one of its dashboards: the alert above the rows, its object already selected, its KPI card marked
 * and its chart with the thresholds. Mark it as reviewed to go on with the next one.
 */
export const ReviewInDashboard: Story = {
  args: { defaultView: { page: 'review', alert: 'occupancy/oakwood', dashboard: 'portfolio/Summary' } },
};

/** On an earlier date everything is as it was on that day: the counts, the table, the charts and the open alert. */
export const TriggeredEarlier: Story = {
  args: { defaultView: { page: 'station', alert: 'ltv/kingsway', day: new Date(2026, 8, 30) }, collapsed: true },
};

/** The same alert once it is reviewed, with the way to the next one. */
export const ReviewedInDashboard: Story = {
  args: { defaultView: { page: 'review', alert: 'ltv/canal', dashboard: 'financial/Financial Covenant' } },
};

/** Manage Alerts with an alert open: what it watches, its thresholds, the dashboards to review it in, who is notified. */
export const ManageAlerts: Story = {
  args: { defaultView: { page: 'setup', alert: 'occupancy' } },
};

/** The setup before the first alert: nothing in the list, nothing open. */
export const NoAlertsInSetup: Story = {
  args: { defaultView: { page: 'setup' }, defaultAlerts: [], notifications: 'none' },
};

/** A new alert. Pick a formula or variable: the name, the dashboards and the unit of the values follow. */
export const NewAlert: Story = { args: { defaultView: { page: 'setup', alert: 'new' } } };

/** Save Alert with fields missing: each one says what to do, and the first gets the focus. */
export const MissingFields: Story = {
  args: { defaultView: { page: 'setup', alert: 'new' }, setup: { defaultChanges: { people: [] }, defaultChecked: true } },
};

/** Unsaved changes, one of them wrong: the critical limit is not past the warning. The list and the footer count them. */
export const UnsavedChanges: Story = {
  args: {
    defaultView: { page: 'setup', alert: 'occupancy' },
    setup: {
      defaultChanges: {
        name: 'Low occupancy, all assets',
        thresholds: [
          { id: 'warning', condition: 'below', value: '93', level: 'warning' },
          { id: 'critical', condition: 'below', value: '94', level: 'critical' },
        ],
      },
    },
  },
};

/** A paused alert keeps its settings but checks nothing: no count in the list, no notifications. */
export const PausedAlert: Story = { args: { defaultView: { page: 'setup', alert: 'debt-yield' } } };

/** A formula no dashboard shows: the alert opens in the Alert Station. */
export const NotOnADashboard: Story = {
  args: {
    defaultView: { page: 'setup', alert: 'new' },
    setup: {
      defaultChanges: {
        reference: 'operational.opex_per_unit',
        name: 'Operating expenses per unit',
        thresholds: [{ id: 'first', condition: 'above', value: '800', level: 'warning' }],
      },
    },
  },
};

/**
 * Deleting asks first: the alert and what it triggered are gone for good. A modal covers the whole window, so on this
 * page it is closed: open it with Delete Alert at the top of the settings.
 */
export const DeleteAlert: Story = {
  args: { defaultView: { page: 'setup', alert: 'occupancy' } },
  render: (args, { viewMode }) => <AlertStation {...args} setup={{ defaultDeleting: viewMode !== 'docs' }} />,
};

/** The search finds nothing. */
export const NoAlertsFound: Story = {
  args: { defaultView: { page: 'setup', alert: 'occupancy' }, setup: { defaultQuery: 'Turnover' } },
};

/** Every triggered alert is reviewed: the table says so, and the reviewed ones are one click away. */
export const AllReviewed: Story = { args: { allReviewed: true, notifications: 'read' } };

/** All values are within their thresholds. */
export const NothingTriggered: Story = {
  args: { defaultAlerts: sampleAlerts.filter((a) => a.id === 'rent' || a.id === 'debt-yield'), notifications: 'read' },
};

/** Nobody has set up an alert yet: the next step is the first one. */
export const NoAlertsYet: Story = { args: { defaultAlerts: [], notifications: 'none' } };

export const Loading: Story = { args: { loading: true } };

/** The setup page on its first load. */
export const SetupLoading: Story = { args: { loading: true, defaultView: { page: 'setup' } } };

/** The alerts could not be loaded. Try Again loads them. */
export const LoadFailed: Story = { args: { failed: true } };

/** Phone (384px): cards under each other, the table scrolls sideways under its pinned first column. */
export const Mobile: Story = { decorators: [deviceFrame('phone')] };

/** Phone: the triggered alert lies over the page. */
export const MobileTriggeredAlert: Story = {
  args: { defaultView: { page: 'station', alert: 'occupancy/oakwood' } },
  decorators: [deviceFrame('phone')],
};

/** Phone: the list or one alert at a time; each threshold takes two lines. */
export const MobileSetup: Story = {
  args: { defaultView: { page: 'setup', alert: 'occupancy' } },
  decorators: [deviceFrame('phone')],
};

/** Phone: reviewing an alert in a dashboard. */
export const MobileReview: Story = {
  args: { defaultView: { page: 'review', alert: 'occupancy/oakwood', dashboard: 'portfolio/Summary' } },
  decorators: [deviceFrame('phone')],
};

/** Tablet (768px). */
export const Tablet: Story = { decorators: [deviceFrame('tablet')] };
