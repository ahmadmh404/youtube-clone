/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { Video } from "lucide-react";
import { EmptyState } from "./empty-state";

describe("EmptyState (shared empty state component)", () => {
  afterEach(() => cleanup());
  it("renders an h2 by default for the heading (covers: AC-5, AC-7)", () => {
    render(<EmptyState heading="No videos yet" icon={Video} />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("No videos yet");
  });

  it("renders an h3 when headingLevel is 3 (covers: AC-7)", () => {
    render(
      <EmptyState heading="No comments yet" icon={Video} headingLevel={3} />,
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading).toHaveTextContent("No comments yet");
  });

  it("renders the description when provided (covers: AC-5)", () => {
    render(
      <EmptyState
        heading="No videos yet"
        description="Upload a video to get started"
        icon={Video}
      />,
    );
    expect(
      screen.getByText("Upload a video to get started"),
    ).toBeInTheDocument();
  });

  it("omits the description when not provided (covers: AC-5)", () => {
    render(<EmptyState heading="No videos yet" icon={Video} />);
    expect(
      screen.queryByText("Upload a video to get started"),
    ).not.toBeInTheDocument();
  });

  it("renders an action link with the given href (covers: AC-1, AC-5)", () => {
    render(
      <EmptyState
        heading="No videos yet"
        icon={Video}
        action={{ label: "Upload your first video", href: "/upload" }}
      />,
    );
    const link = screen.getByRole("link", { name: "Upload your first video" });
    expect(link).toHaveAttribute("href", "/upload");
  });

  it("renders an action button and calls onClick when clicked (covers: AC-2, AC-5)", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <EmptyState
        heading="No comments yet"
        icon={Video}
        action={{ label: "Add a comment", onClick }}
      />,
    );
    const button = screen.getByRole("button", { name: "Add a comment" });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("omits the action when not provided (covers: AC-5)", () => {
    render(<EmptyState heading="No videos yet" icon={Video} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the icon (covers: AC-5, AC-7)", () => {
    const { container } = render(
      <EmptyState heading="No videos yet" icon={Video} />,
    );
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
  });

  it("applies compact styling when compact is true (covers: AC-5)", () => {
    const { container } = render(
      <EmptyState heading="No subscriptions yet" icon={Video} compact />,
    );
    expect(container.firstChild).toHaveClass("p-6");
  });
});
