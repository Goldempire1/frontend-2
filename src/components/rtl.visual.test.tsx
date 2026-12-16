/**
 * RTL visual tests (#1063).
 *
 * `isRTLLocale` and `LocaleContext` set `dir`, but nothing previously proved
 * Navbar, BountyCard, and DashboardShell still render correctly once that
 * direction is right-to-left — the layout depends on Tailwind logical
 * properties (`start-0`, `ps-*`, `rtl:*`) which silently do the wrong thing
 * if a physical class (`left-0`, `pl-*`) sneaks in.
 */

import { render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/context/LocaleContext";
import { LOCALE_STORAGE_KEY } from "@/lib/locale";
import { Navbar } from "@/components/layout/Navbar";
import { BountyCard } from "@/components/bounty/BountyCard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/context/WalletContext";
import { usePathname } from "next/navigation";
import type { Bounty } from "@/types";

jest.mock("@/context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/context/WalletContext", () => ({ useWallet: jest.fn() }));
jest.mock("next/navigation", () => ({ usePathname: jest.fn() }));

jest.mock("@/components/ui/NetworkBadge", () => ({
  NetworkBadge: () => <span data-testid="network-badge" />,
}));
jest.mock("@/components/ui/ThemeToggle", () => ({
  ThemeToggle: () => <span data-testid="theme-toggle" />,
}));
jest.mock("@/components/ui/Avatar", () => ({
  Avatar: ({ seed }: { seed: string }) => <span data-testid="avatar" data-seed={seed} />,
}));
jest.mock("next/link", () => {
  const Link = ({
    href,
    children,
    ...props
  }: { href: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const anchorProps = { ...props } as Record<string, unknown>;
    delete anchorProps.prefetch;
    return (
      <a href={href} {...anchorProps}>
        {children}
      </a>
    );
  };
  return { __esModule: true, default: Link };
});

const mockedUseAuth = useAuth as jest.Mock;
const mockedUseWallet = useWallet as jest.Mock;
const mockedUsePathname = usePathname as jest.Mock;

function makeBounty(overrides: Partial<Bounty> = {}): Bounty {
  return {
    id: "bounty-1",
    repo: "smartdrop-backend",
    org: "SmartDropLabs",
    issueNumber: 42,
    title: "Fix retry backoff jitter",
    description: "Plain description",
    reward: 500,
    asset: "USDC",
    difficulty: "intermediate",
    status: "open",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    labels: [],
    ...overrides,
  };
}

function renderInRTL(node: React.ReactElement) {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, "ar");
  return render(<LocaleProvider>{node}</LocaleProvider>);
}

const html = document.documentElement;

afterEach(() => {
  window.localStorage.clear();
  html.removeAttribute("lang");
  html.removeAttribute("dir");
});

beforeEach(() => {
  mockedUseAuth.mockReturnValue({
    user: null,
    loading: false,
    logout: jest.fn(),
  });
  mockedUseWallet.mockReturnValue({
    address: null,
    network: null,
    connecting: false,
    error: null,
    initializing: false,
    addressMismatch: false,
    networkMismatch: false,
    linkState: "none",
    connect: jest.fn(),
    disconnect: jest.fn(),
    getError: jest.fn(),
  });
  mockedUsePathname.mockReturnValue("/issues");
});

describe("RTL rendering with locale ar (#1063)", () => {
  it("Navbar renders and uses logical/RTL-aware classes, not physical ones", () => {
    renderInRTL(<Navbar />);

    expect(html.getAttribute("dir")).toBe("rtl");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();

    // Dropdown anchoring must follow inline-start, not physical left.
    const menu = screen.getByRole("navigation", { name: "Main" });
    const startAnchored = menu.querySelector(".start-0");
    expect(startAnchored).not.toBeNull();
    // Chevron flips for RTL rather than pointing the wrong way.
    const chevron = menu.querySelector(".rtl\\:rotate-180");
    expect(chevron).not.toBeNull();
  });

  it("BountyCard renders and uses logical padding/start classes, not physical ones", () => {
    const { container } = renderInRTL(<BountyCard bounty={makeBounty()} />);

    expect(html.getAttribute("dir")).toBe("rtl");
    expect(screen.getByText("Fix retry backoff jitter")).toBeInTheDocument();

    // Accent bar sits on the inline-start edge and content is padded from it.
    const card = container.querySelector("a");
    expect(card?.className).toContain("before:start-0");
    expect(card?.className).not.toMatch(/\bleft-0\b/);
    const padded = container.querySelector(".ps-2");
    expect(padded).not.toBeNull();
    expect(container.innerHTML).not.toMatch(/\bpl-2\b/);
  });

  it("DashboardShell renders its nav and title under RTL", () => {
    renderInRTL(
      <DashboardShell role="contributor" title="Test Dashboard">
        <p>child content</p>
      </DashboardShell>,
    );

    expect(html.getAttribute("dir")).toBe("rtl");
    expect(screen.getByText("Test Dashboard")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Dashboard sections" })).toBeInTheDocument();
    expect(screen.getByText("child content")).toBeInTheDocument();
  });
});
