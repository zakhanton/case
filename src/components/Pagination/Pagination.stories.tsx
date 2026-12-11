import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { specDescription } from '../../docs/spec';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationPerPage,
  paginationRange,
} from './Pagination';
import spec from './Pagination.spec.md?raw';

interface ExampleProps {
  pageCount?: number;
  initialPage?: number;
  iconOnly?: boolean;
  perPage?: boolean;
}

/** Working example: page state, Previous/Next disabled at the ends, ellipses from `paginationRange`. */
function Example({ pageCount = 10, initialPage = 1, iconOnly = false, perPage = false }: ExampleProps) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(10);
  return (
    <Pagination>
      {perPage && (
        <PaginationPerPage
          value={pageSize}
          onChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      )}
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious iconOnly={iconOnly} disabled={page === 1} onClick={() => setPage(page - 1)} />
        </PaginationItem>
        {paginationRange(page, pageCount).map((item, i) => (
          <PaginationItem key={item === 'ellipsis' ? `ellipsis-${i}` : item}>
            {item === 'ellipsis' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink isActive={item === page} onClick={() => setPage(item)}>
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext iconOnly={iconOnly} disabled={page === pageCount} onClick={() => setPage(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  render: () => (
    <div className="w-full pb-40">
      <Example perPage />
    </div>
  ),
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The parts as in shadcn: a fixed set of links with one ellipsis. */
export const Parts: Story = {
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink isActive>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

/** Pages only, centered. */
export const PagesOnly: Story = {
  name: 'Pages Only',
  render: () => <Example />,
};

/** `PaginationPerPage` first: "Rows per page" with a small `SelectInput` on the left, pages on the right. Changing it goes back to page 1. */
export const PerPage: Story = {
  name: 'Per Page',
  render: () => (
    <div className="w-full pb-40">
      <Example perPage pageCount={20} initialPage={4} />
    </div>
  ),
};

/** Current page at the start, in the middle and at the end: one or two ellipses, always the same number of items. */
export const Ellipsis: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      <Example pageCount={20} initialPage={1} />
      <Example pageCount={20} initialPage={10} />
      <Example pageCount={20} initialPage={20} />
    </div>
  ),
};

/** Up to 7 pages: every page, no ellipsis. */
export const FewPages: Story = {
  name: 'Few Pages',
  render: () => <Example pageCount={5} initialPage={3} />,
};

/** Three-digit page numbers: links grow wider and stay the same height. */
export const ManyPages: Story = {
  name: 'Many Pages',
  render: () => <Example pageCount={240} initialPage={118} />,
};

/** Previous and Next as icon buttons, for narrow places such as a drawer or a table footer. */
export const IconOnly: Story = {
  name: 'Icon Only',
  render: () => (
    <Example iconOnly perPage pageCount={12} initialPage={6} />
  ),
};

/** States: current page (`outline`), other pages and hover (`ghost`), disabled Previous on the first page. */
export const States: Story = {
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious disabled />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink isActive>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink disabled>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};
