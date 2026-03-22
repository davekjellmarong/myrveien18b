import { vi, describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const mockTasks = [
  { id: 1, title: "Bygge rekkverk", priority: "høy",     status: "ikke_startet", category: "bygg", roomId: 1 },
  { id: 2, title: "Male dør",       priority: "middels", status: "ikke_startet", category: "male", roomId: 1 },
  { id: 3, title: "Vaske huset",    priority: "lav",     status: "ikke_startet", category: "rydding", roomId: 2 },
  { id: 4, title: "Ferdig oppgave", priority: "høy",     status: "ferdig",       category: "bygg", roomId: 1 },
  { id: 5, title: "Generell rydding", priority: "middels", status: "ikke_startet", category: "bygg", roomId: null },
];

const mockRooms = [
  { id: 1, name: "Stue",    floor: 1 },
  { id: 2, name: "Bad",     floor: 2 },
  { id: 3, name: "Kjøkken", floor: 1 },
];

beforeEach(() => {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (url.includes("/api/tasks"))
      return Promise.resolve({ json: () => Promise.resolve(mockTasks) });
    if (url.includes("/api/rooms"))
      return Promise.resolve({ json: () => Promise.resolve(mockRooms) });
    return Promise.resolve({ json: () => Promise.resolve([]) });
  });
});

import OversiktPage from "@/app/oversikt/page";

describe("OversiktPage", () => {
  it("renders the page heading", async () => {
    render(<OversiktPage />);
    expect(screen.getByText("Romsoversikt")).toBeInTheDocument();
  });

  it("shows all rooms after loading", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      expect(screen.getByText("Stue")).toBeInTheDocument();
      expect(screen.getByText("Bad")).toBeInTheDocument();
      expect(screen.getByText("Kjøkken")).toBeInTheDocument();
    });
  });

  it("shows task chips inside their room", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      expect(screen.getByText("Bygge rekkverk")).toBeInTheDocument();
      expect(screen.getByText("Male dør")).toBeInTheDocument();
    });
  });

  it("hides completed tasks by default", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      expect(screen.queryByText("Ferdig oppgave")).not.toBeInTheDocument();
    });
  });

  it("shows completed tasks when toggling status filter", async () => {
    render(<OversiktPage />);
    await waitFor(() => screen.getByText("Stue"));

    await userEvent.click(screen.getByText("Viser uferdig"));
    expect(screen.getByText("Ferdig oppgave")).toBeInTheDocument();
  });

  it("shows 'Uten rom' section for tasks with no roomId", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      // Section label "Uten rom" should appear
      expect(screen.getByText("Uten rom")).toBeInTheDocument();
      // The task chip for the no-room task should appear
      expect(screen.getByText("Generell rydding")).toBeInTheDocument();
    });
  });

  it("filters to floor 1 when clicking 1. etasje tab", async () => {
    render(<OversiktPage />);
    await waitFor(() => screen.getByText("Stue"));

    // Click the tab button specifically (first occurrence = tab button)
    const buttons = screen.getAllByText("1. etasje");
    await userEvent.click(buttons[0]);

    expect(screen.getByText("Stue")).toBeInTheDocument();
    expect(screen.getByText("Kjøkken")).toBeInTheDocument();
    expect(screen.queryByText("Bad")).not.toBeInTheDocument();
  });

  it("filters to floor 2 when clicking 2. etasje tab", async () => {
    render(<OversiktPage />);
    await waitFor(() => screen.getByText("Bad"));

    const buttons = screen.getAllByText("2. etasje");
    await userEvent.click(buttons[0]);

    expect(screen.getByText("Bad")).toBeInTheDocument();
    expect(screen.queryByText("Stue")).not.toBeInTheDocument();
  });

  it("filters by priority - only shows høy tasks when selecting Høy", async () => {
    render(<OversiktPage />);
    await waitFor(() => screen.getByText("Stue"));

    // "Høy" appears in both filter bar and legend — click the first one (filter button)
    const høyButtons = screen.getAllByText("Høy");
    await userEvent.click(høyButtons[0]);

    expect(screen.getByText("Bygge rekkverk")).toBeInTheDocument();
    expect(screen.queryByText("Male dør")).not.toBeInTheDocument();
  });

  it("shows total uferdig count in header", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      // 4 uferdig tasks (excluding the "ferdig" one)
      expect(screen.getByText(/4 uferdig/)).toBeInTheDocument();
    });
  });

  it("shows høy priority count in header", async () => {
    render(<OversiktPage />);
    await waitFor(() => {
      // 1 høy uferdig (id:1, id:4 is ferdig)
      expect(screen.getByText(/1 høy prioritet/)).toBeInTheDocument();
    });
  });

  it("renders legend and filter buttons with priority indicators", async () => {
    render(<OversiktPage />);
    // Multiple "Høy"/"Middels"/"Lav" elements are expected (filter + legend)
    expect(screen.getAllByText("Høy").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Middels").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Lav").length).toBeGreaterThanOrEqual(1);
  });

  it("shows loading skeletons initially", () => {
    global.fetch = vi.fn(() => new Promise(() => {})); // never resolves
    render(<OversiktPage />);
    const skeletons = document.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBeGreaterThan(0);
  });
});
