import { useState } from 'react';
import { Button, ButtonGroup } from '../../components';
import { Markdown } from '../artifact/Markdown';
import choosing from '../guidelines/choosing-components.md?raw';
import dates from '../guidelines/dates.md?raw';
import dosAndDonts from '../guidelines/dos-and-donts.md?raw';
import errors from '../guidelines/error-messages.md?raw';
import review from '../guidelines/ui-review.md?raw';

const GUIDELINES = [
  { label: 'Choosing Components', text: choosing },
  { label: 'Error Messages', text: errors },
  { label: 'Dates', text: dates },
  { label: "Do's and Don'ts", text: dosAndDonts },
  { label: 'UI Review', text: review },
];

/** The guidelines of src/docs/guidelines, one at a time. Capitalization is on the Text Styles tab. */
export function Guidelines() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <div className="overflow-x-auto">
        <ButtonGroup label="Guideline">
          {GUIDELINES.map((g, i) => (
            <Button key={g.label} pressed={open === i} onClick={() => setOpen(i)}>
              {g.label}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <Markdown>{GUIDELINES[open].text}</Markdown>
    </>
  );
}
