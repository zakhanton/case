/**
 * Spec text for a component's docs page: the *.spec.md content minus its H1,
 * because Storybook already shows the title. Use in every component's stories:
 *
 *   import spec from './Button.spec.md?raw';
 *   parameters: { docs: { description: { component: specDescription(spec) } } }
 */
export const specDescription = (raw: string) => raw.replace(/^#\s.*\n+/, '');
