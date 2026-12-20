import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";
import { SortableCardItem } from "../SortableCardItem";
import { makeCard } from "../../../test/builders";

let mockIsMobile = false;

vi.mock("../../../hooks", () => ({
  useIsMobile: () => mockIsMobile,
  useInlineEdit: () => ({ onKeyDown: vi.fn(), onBlur: vi.fn() }),
}));

vi.mock("../../../theme/useTheme", () => ({
  useTheme: () => ({}),
}));

const mockUseSortable = vi.fn();

vi.mock("@dnd-kit/sortable", () => ({
  useSortable: (...args: unknown[]) => mockUseSortable(...args),
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: { Transform: { toString: () => undefined } },
}));

function sortableDefaults(overrides: Record<string, unknown> = {}) {
  return {
    attributes: {},
    listeners: {},
    setActivatorNodeRef: () => {},
    setNodeRef: () => {},
    transform: null,
    transition: undefined,
    isDragging: false,
    ...overrides,
  };
}

const baseProps = {
  card: makeCard({ id: "c1", number: 1, title: "Test card" }),
  onCopy: vi.fn(),
  onArchive: vi.fn(),
  onUpdate: vi.fn(),
  onOpenDetail: vi.fn(),
  density: "medium" as const,
  columnId: "col-1",
  index: 0,
  cardTypes: [],
};

describe("SortableCardItem", () => {
  beforeEach(() => {
    mockIsMobile = false;
  });

  it("renders a drag grip and an always-visible actions menu when not dragging", async () => {
    mockUseSortable.mockReturnValue(sortableDefaults({ isDragging: false }));
    render(<SortableCardItem {...baseProps} />);
    expect(screen.getByTestId("card-drag-0")).toBeInTheDocument();
    expect(screen.getByTestId("card-menu-0")).toBeInTheDocument();
    // The actions live in the menu, not on the card
    expect(screen.queryByTestId("card-copy-0")).not.toBeInTheDocument();

    await userEvent.click(screen.getByTestId("card-menu-0"));
    expect(screen.getByTestId("card-detail-0")).toBeInTheDocument();
    expect(screen.getByTestId("card-copy-0")).toBeInTheDocument();
    expect(screen.getByTestId("card-archive-0")).toBeInTheDocument();
  });

  it("hides the grip and menu when dragging to prevent tooltip flash", () => {
    mockUseSortable.mockReturnValue(sortableDefaults({ isDragging: true }));
    render(<SortableCardItem {...baseProps} />);
    expect(screen.queryByTestId("card-drag-0")).not.toBeInTheDocument();
    expect(screen.queryByTestId("card-menu-0")).not.toBeInTheDocument();
  });

  it("renders textarea on desktop", () => {
    mockUseSortable.mockReturnValue(sortableDefaults());
    render(<SortableCardItem {...baseProps} />);
    expect(
      screen.getByRole("textbox", { name: /card content/i }),
    ).toBeInTheDocument();
    // card-content is a textarea, not a button, on desktop
    expect(screen.getByTestId("card-content-0").tagName).toBe("TEXTAREA");
  });

  it("renders a tappable button instead of textarea on mobile", () => {
    mockIsMobile = true;
    mockUseSortable.mockReturnValue(sortableDefaults());
    render(<SortableCardItem {...baseProps} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-content-0")).toBeInTheDocument();
  });

  it("calls onOpenDetail when card body is tapped on mobile", async () => {
    mockIsMobile = true;
    mockUseSortable.mockReturnValue(sortableDefaults());
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);
    await userEvent.click(screen.getByTestId("card-content-0"));
    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });

  it("renders textarea without rows and with field-sizing style when density is dynamic", () => {
    mockUseSortable.mockReturnValue(sortableDefaults());
    render(<SortableCardItem {...baseProps} density="dynamic" />);
    const textarea = screen.getByRole("textbox", { name: /card content/i });
    expect(textarea).not.toHaveAttribute("rows");
    // jsdom stores unknown CSS properties in the style object but does not
    // serialize them to the style attribute — check the JS style property directly.
    expect((textarea as HTMLTextAreaElement).style.fieldSizing).toBe("content");
  });

  it("updates the textarea when the title changes from outside while not editing", () => {
    mockUseSortable.mockReturnValue(sortableDefaults());
    const { rerender } = render(<SortableCardItem {...baseProps} />);
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textarea.value).toBe("Test card");

    rerender(
      <SortableCardItem
        {...baseProps}
        card={makeCard({ id: "c1", number: 1, title: "Edited elsewhere" })}
      />,
    );

    expect(textarea.value).toBe("Edited elsewhere");
  });

  it("does not overwrite the textarea while the user is typing in it", async () => {
    mockUseSortable.mockReturnValue(sortableDefaults());
    const user = userEvent.setup();
    const { rerender } = render(<SortableCardItem {...baseProps} />);
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;

    await user.click(textarea);
    await user.type(textarea, " draft");
    expect(textarea.value).toBe("Test card draft");

    rerender(
      <SortableCardItem
        {...baseProps}
        card={makeCard({ id: "c1", number: 1, title: "Edited elsewhere" })}
      />,
    );

    expect(textarea.value).toBe("Test card draft");
  });
});

describe("opening a card's details", () => {
  beforeEach(() => {
    mockIsMobile = false;
    mockUseSortable.mockReturnValue(sortableDefaults());
  });

  it("opens details when the card's padding is clicked", async () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);

    await userEvent.click(screen.getByTestId("card-0"));

    expect(onOpenDetail).toHaveBeenCalledWith("c1");
  });

  it("does not open details when the title is clicked", async () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);

    await userEvent.click(screen.getByTestId("card-content-0"));

    expect(onOpenDetail).not.toHaveBeenCalled();
  });

  it("opens details from the type badge button with the mouse", async () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Open details for Test card" }),
    );

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });

  it("opens details from the type badge with Enter, once", async () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);

    screen.getByRole("button", { name: "Open details for Test card" }).focus();
    await userEvent.keyboard("{Enter}");

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });

  it("does not open details at the end of a drag", () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);
    const card = screen.getByTestId("card-0");

    // Pressed at one spot, released 40px away: a drag, not a click
    fireEvent.pointerDown(card, { clientX: 10, clientY: 10 });
    fireEvent.click(card, { clientX: 50, clientY: 10 });

    expect(onOpenDetail).not.toHaveBeenCalled();
  });

  it("still opens details for a click that barely moves", () => {
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);
    const card = screen.getByTestId("card-0");

    fireEvent.pointerDown(card, { clientX: 10, clientY: 10 });
    fireEvent.click(card, { clientX: 12, clientY: 11 });

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });

  it("opens details once on mobile, from the card's own button", async () => {
    mockIsMobile = true;
    const onOpenDetail = vi.fn();
    render(<SortableCardItem {...baseProps} onOpenDetail={onOpenDetail} />);

    await userEvent.click(screen.getByTestId("card-content-0"));

    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });
});
