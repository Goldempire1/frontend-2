/**
 * error.test.tsx (#1048)
 *
 * Each route-level error.tsx wraps ErrorBoundary. These tests pin the three
 * behaviours every route error screen must have: the error message is shown,
 * the retry button calls reset(), and a navigation link is present.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppError from "./error";
import IssuesError from "./issues/error";
import DashboardError from "./dashboard/error";
import MilestonesError from "./milestones/error";
import ConnectError from "./connect/error";
import AuthCallbackError from "./auth/callback/error";
import IssueDetailError from "./issues/[id]/error";
import ReputationError from "./reputation/[handle]/error";

const cases = [
  { name: "app/error", Comp: AppError, title: "Something went wrong" },
  { name: "issues/error", Comp: IssuesError, title: "Failed to load issues" },
  { name: "dashboard/error", Comp: DashboardError, title: "Failed to load dashboard" },
  { name: "milestones/error", Comp: MilestonesError, title: "Failed to load milestones" },
  { name: "connect/error", Comp: ConnectError, title: "Failed to load connection status" },
  { name: "auth/callback/error", Comp: AuthCallbackError, title: "Sign-in failed" },
  { name: "issues/[id]/error", Comp: IssueDetailError, title: "Failed to load issue" },
  {
    name: "reputation/[handle]/error",
    Comp: ReputationError,
    title: "Failed to load reputation profile",
  },
] as const;

describe.each(cases)("error boundary: $name", ({ Comp, title }) => {
  it("displays the error message and route title", () => {
    render(<Comp error={new Error("boom")} reset={() => {}} />);
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText("boom")).toBeInTheDocument();
  });

  it("calls reset when Try again is clicked", async () => {
    const reset = jest.fn();
    render(<Comp error={new Error("boom")} reset={reset} />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("has a navigation link", () => {
    render(<Comp error={new Error("boom")} reset={() => {}} />);
    expect(screen.getByRole("link", { name: "Go to homepage" })).toHaveAttribute("href", "/");
  });
});
