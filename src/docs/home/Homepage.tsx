import { useEffect, useState, type ReactNode } from 'react';
import { iconNames } from '../../components';
import { ColorTokens, colorCounts } from './ColorTokens';
import { ComponentSearch } from './ComponentSearch';
import { IconGallery } from './IconGallery';
import { components, pages, templates } from './registry';
import { Code, Section } from './Section';
import { SizeTokens } from './SizeTokens';
import { Guidelines } from './Guidelines';
import { TextStyles } from './TextStyles';
import { Markdown } from '../artifact/Markdown';
import capitalization from '../guidelines/capitalization.md?raw';

const TABS = [
  { id: 'colors', label: 'Colors' },
  { id: 'sizes', label: 'Sizes' },
  { id: 'text', label: 'Text Styles' },
  { id: 'components', label: 'Components' },
  { id: 'templates', label: 'Templates' },
  { id: 'pages', label: 'Pages' },
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'icons', label: 'Icons' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const isTab = (id: string): id is TabId => TABS.some((t) => t.id === id);

/** Active tab, kept in the URL hash (#icons) so a tab can be linked to. */
function useTab() {
  const fromHash = () => {
    const h = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
    return isTab(h) ? h : 'colors';
  };
  const [tab, setTab] = useState<TabId>(fromHash);
  useEffect(() => {
    const onHash = () => setTab(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const select = (id: TabId) => {
    setTab(id);
    history.replaceState(null, '', `#${id}`);
  };
  return [tab, select] as const;
}

export function Homepage() {
  const [tab, setTab] = useTab();
  const stats = [
    { value: components.length, label: components.length === 1 ? 'component' : 'components' },
    { value: templates.length, label: templates.length === 1 ? 'template' : 'templates' },
    { value: pages.length, label: pages.length === 1 ? 'page' : 'pages' },
    { value: colorCounts.semantic, label: 'semantic colors' },
    { value: colorCounts.primitives, label: 'primitive colors' },
    { value: iconNames.length.toLocaleString('en'), label: 'icons' },
  ];

  const panels: Record<TabId, ReactNode> = {
    colors: (
      <Section
        id="colors"
        title="Colors"
        intro={
          <>
            <Code>X</Code> is a background and <Code>on-X</Code> is the text on it; states add{' '}
            <Code>-hover</Code>, <Code>-pressed</Code> or <Code>-disabled</Code>:{' '}
            <Code>bg-primary</Code>, <Code>hover:bg-primary-hover</Code>,{' '}
            <Code>text-on-primary</Code>, <Code>border-line</Code>. Click a token to copy its name.
          </>
        }
      >
        <ColorTokens />
      </Section>
    ),
    sizes: (
      <Section
        id="sizes"
        title="Sizes"
      >
        <SizeTokens />
      </Section>
    ),
    text: (
      <Section
        id="text"
        title="Text Styles"
        intro={
          <>
            Noto Sans (<Code>font-sans</Code>) for all text. The one exception is Code M and Code
            S (Noto Sans Mono), used only in the ExpressionEditor. Each class sets size, line height
            and the style's default weight: <Code>text-h3</Code>, <Code>text-body-m</Code>. Add a weight
            only where the style allows a second one: <Code>text-body-m font-medium</Code>. Click a
            sample to copy its classes. Capitalization rules are below the styles.
          </>
        }
      >
        <TextStyles />
        <div id="capitalization" className="mt-4">
          <Markdown>{capitalization}</Markdown>
        </div>
      </Section>
    ),
    components: (
      <Section
        id="components"
        title="Components"
        intro="Search by name, or by anything in a component's spec: a variant, a prop, a state or a rule. Each result opens the component's own page, which you can link to directly."
      >
        <ComponentSearch />
      </Section>
    ),
    templates: (
      <Section
        id="templates"
        title="Templates"
        intro="Page layouts that compose library components: every portal page starts from one. Search by name or by anything in a template's spec. Each result opens the template's own page with every example; open an example fullscreen from there."
      >
        <ComponentSearch entries={templates} noun="template" />
      </Section>
    ),
    pages: (
      <Section
        id="pages"
        title="Pages"
        intro="Portal pages and flows, built from the templates and components and clickable from end to end. Search by name or by anything in a page's spec. Each result opens the page's own page with every state; open a state fullscreen from there."
      >
        <ComponentSearch entries={pages} noun="page" />
      </Section>
    ),
    guidelines: (
      <Section
        id="guidelines"
        title="Guidelines"
        intro="Rules that span components: which one to use, how to write error messages, common mistakes, and what to check in a UI review. Rules of one component are in its spec."
      >
        <Guidelines />
      </Section>
    ),
    icons: (
      <Section
        id="icons"
        title="Icons"
        intro={
          <>
            Use with <Code>{'<Icon name="search" />'}</Code>: regular weight and 16px by default,
            colored by the text token of its parent (<Code>text-on-surface-muted</Code>). Search,
            then click an icon to copy its name.
          </>
        }
      >
        <IconGallery />
      </Section>
    ),
  };

  return (
    <div className="font-sans text-on-surface">
      <header>
        <p className="text-body-m font-medium text-on-surface-muted">sRE Design System</p>
        <h1 className="mt-2 text-h1">Design System for Real Estate Asset Management</h1>
        <p className="mt-4 max-w-2xl text-body-l text-on-surface-muted">
          Tokens, components, page templates, pages and icons for the asset management and reporting portal. Every value
          here comes from <Code>src/tokens</Code>, and every component page shows its spec, live
          examples and props. Click a token or an icon to copy its name.
        </p>

        <dl className="mt-6 flex flex-wrap gap-8">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-h2">{s.value}</dd>
              <dd className="text-body-s text-on-surface-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div
        role="tablist"
        aria-label="Design system sections"
        className="sticky top-0 z-10 mt-8 flex gap-1 overflow-x-auto border-b border-line bg-surface"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={
              '-mb-px shrink-0 border-b-2 px-4 py-3 text-body-m font-medium whitespace-nowrap transition-colors ' +
              (tab === t.id
                ? 'border-line-accent text-on-surface'
                : 'border-transparent text-on-surface-muted hover:text-on-surface')
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-8">
        {panels[tab]}
      </div>
    </div>
  );
}
