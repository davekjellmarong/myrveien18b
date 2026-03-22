import { vi, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    className,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const mockUsePathname = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

import BottomNav from "@/components/BottomNav";

describe("BottomNav", () => {
  it("renders all nav item labels", () => {
    mockUsePathname.mockReturnValue("/");
    render(<BottomNav />);

    expect(screen.getByText("Hjem")).toBeInTheDocument();
    expect(screen.getByText("Oversikt")).toBeInTheDocument();
    expect(screen.getByText("Oppgaver")).toBeInTheDocument();
    expect(screen.getByText("Handel")).toBeInTheDocument();
    expect(screen.getByText("Rom")).toBeInTheDocument();
    expect(screen.getByText("Bilder")).toBeInTheDocument();
    expect(screen.getByText("Innst.")).toBeInTheDocument();
  });

  it("renders nav links with correct hrefs", () => {
    mockUsePathname.mockReturnValue("/");
    render(<BottomNav />);

    expect(screen.getByText("Hjem").closest("a")).toHaveAttribute("href", "/");
    expect(screen.getByText("Oversikt").closest("a")).toHaveAttribute(
      "href",
      "/oversikt"
    );
    expect(screen.getByText("Oppgaver").closest("a")).toHaveAttribute(
      "href",
      "/oppgaver"
    );
    expect(screen.getByText("Handel").closest("a")).toHaveAttribute(
      "href",
      "/handleliste"
    );
    expect(screen.getByText("Rom").closest("a")).toHaveAttribute(
      "href",
      "/rom"
    );
    expect(screen.getByText("Bilder").closest("a")).toHaveAttribute(
      "href",
      "/bilder"
    );
    expect(screen.getByText("Innst.").closest("a")).toHaveAttribute(
      "href",
      "/innstillinger"
    );
  });

  it("applies blue color class to active item when on home", () => {
    mockUsePathname.mockReturnValue("/");
    render(<BottomNav />);

    const homeLink = screen.getByText("Hjem").closest("a");
    expect(homeLink).toHaveClass("text-blue-600");
  });

  it("applies gray color class to inactive items when on home", () => {
    mockUsePathname.mockReturnValue("/");
    render(<BottomNav />);

    const oppgaverLink = screen.getByText("Oppgaver").closest("a");
    expect(oppgaverLink).toHaveClass("text-gray-500");
    expect(oppgaverLink).not.toHaveClass("text-blue-600");
  });

  it("marks oppgaver as active when pathname starts with /oppgaver", () => {
    mockUsePathname.mockReturnValue("/oppgaver/1");
    render(<BottomNav />);

    const oppgaverLink = screen.getByText("Oppgaver").closest("a");
    expect(oppgaverLink).toHaveClass("text-blue-600");
  });

  it("marks rom as active when pathname is /rom", () => {
    mockUsePathname.mockReturnValue("/rom");
    render(<BottomNav />);

    const romLink = screen.getByText("Rom").closest("a");
    expect(romLink).toHaveClass("text-blue-600");
  });

  it("does not mark home as active when on /oppgaver", () => {
    mockUsePathname.mockReturnValue("/oppgaver");
    render(<BottomNav />);

    const homeLink = screen.getByText("Hjem").closest("a");
    expect(homeLink).not.toHaveClass("text-blue-600");
  });

  it("marks innstillinger as active when on /innstillinger", () => {
    mockUsePathname.mockReturnValue("/innstillinger");
    render(<BottomNav />);

    const innstLink = screen.getByText("Innst.").closest("a");
    expect(innstLink).toHaveClass("text-blue-600");
  });
});
