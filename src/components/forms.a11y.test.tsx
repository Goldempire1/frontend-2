/**
 * #1038 — jest-axe accessibility audit for form components.
 *
 * Verifies that funding/deposit inputs wire `aria-invalid`,
 * `aria-describedby`, and `sr-only` labels correctly, and that the
 * create/attach dialogs have no critical or serious axe violations.
 */
import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { MilestoneFundButton, PoolDepositButton, CreateMilestoneButton, AttachIssueButton } from "@/app/milestones/MilestoneActions";
import { CreatePoolButton } from "@/components/pools/PoolManagement";
import { CreateTeamButton } from "@/components/teams/TeamManagement";

expect.extend(toHaveNoViolations);

jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}));

jest.mock("@/hooks/useWalletAction", () => ({
  useWalletAction: () => ({
    runWithWallet: jest.fn().mockResolvedValue({ ok: true }),
    connecting: false,
  }),
}));

jest.mock("@/lib/api", () => ({
  apiPost: jest.fn().mockResolvedValue({}),
  apiRequest: jest.fn().mockResolvedValue({}),
  ApiRequestError: class ApiRequestError extends Error {},
}));

describe("form inputs — accessibility audit (#1038)", () => {
  it("MilestoneFundButton input has no axe violations and wires aria attributes", async () => {
    const { container } = render(<MilestoneFundButton milestoneId="m1" milestoneName="Beta" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const input = screen.getByRole("spinbutton");
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).toHaveAccessibleName(/funding amount/i);
  });

  it("PoolDepositButton input has no axe violations and wires aria attributes", async () => {
    const { container } = render(<PoolDepositButton poolId="p1" poolRepo="org/repo" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const input = screen.getByRole("spinbutton");
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).toHaveAccessibleName(/deposit amount/i);
  });

  it("CreateMilestoneButton dialog has no axe violations when open", async () => {
    const { container, getByRole } = render(<CreateMilestoneButton />);
    getByRole("button", { name: /create milestone/i }).click();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("AttachIssueButton dialog has no axe violations when open", async () => {
    const { container, getByRole } = render(<AttachIssueButton milestoneId="m1" />);
    getByRole("button", { name: /attach issue/i }).click();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("CreatePoolButton form has no axe violations when open", async () => {
    const { container, getByRole } = render(<CreatePoolButton />);
    getByRole("button", { name: /create pool/i }).click();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("CreateTeamButton form has no axe violations when open", async () => {
    const { container, getByRole } = render(<CreateTeamButton />);
    getByRole("button", { name: /create team/i }).click();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
