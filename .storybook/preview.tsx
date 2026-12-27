import type { Preview } from '@storybook/react-vite';
import { Controls, Description, Primary, Stories, Title } from '@storybook/addon-docs/blocks';
import '../src/styles/index.css';

const preview: Preview = {
  // Every component, template and page gets its own docs page (Components/<Name>/Docs).
  tags: ['autodocs'],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
    options: {
      storySort: { order: ['Home', 'Components', 'Templates', 'Pages'] },
    },
    docs: {
      // Component page: title, live playground, the spec (*.spec.md), then every story.
      page: () => (
        <>
          <Title />
          <Primary />
          <Controls />
          <Description />
          <Stories title="Examples" />
        </>
      ),
    },
  },
};

export default preview;
