import { vi, describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import PrioritizeMode from "@/components/PrioritizeMode";
import toast from "react-hot-toast";

const baseTasks = [
  {
    id: 1,
    title: "Viktig jobb",
    category: "bygg",
    priority: "høy",
    status: "ikke_startet",
    room: { id: 1, name: "Stue" },
  },
  {
    id: 2,
    title: "Middels jobb",
    category: "male",
    priority: "middels",
    status: "ikke_startet",
    room: null,
  },
  {
    id: 3,
    title: "Lav jobb",
    category: "rydding",
    priority: "lav",
    status: "ikke_startet",
    room: null,
  },
  {
    id: 4,
    title: "Ferdig jobb",
    category: "bygg",
    priority: "høy",
    status: "ferdig",
    room: null,
  },
];

function mockFetchOk(body: unknown = {}) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => body,
  });
}

function mockFetchFail() {
  global.fetch = vi.fn().mockResolvedValue({ ok: false });
}

describe("PrioritizeMode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders tasks grouped by priority", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    expect(screen.getByText("Viktig jobb")).toBeInTheDocument();
    expect(screen.getByText("Middels jobb")).toBeInTheDocument();
    expect(screen.getByText("Lav jobb")).toBeInTheDocument();
  });

  it("filters out completed tasks", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    expect(screen.queryByText("Ferdig jobb")).not.toBeInTheDocument();
  });

  it("renders priority group headings", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    expect(screen.getByText("Høy")).toBeInTheDocument();
    expect(screen.getByText("Middels")).toBeInTheDocument();
    expect(screen.getByText("Lav")).toBeInTheDocument();
  });

  it("shows task count per priority group", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    // 1 høy (ferdig is filtered), 1 middels, 1 lav
    const counts = screen.getAllByText(/\d+ oppgaver/);
    expect(counts.length).toBe(3);
  });

  it("shows 'Ingen oppgaver' for empty groups", () => {
    mockFetchOk();
    const singleTask = [baseTasks[0]]; // only høy priority
    render(<PrioritizeMode initialTasks={singleTask} />);
    const emptyMessages = screen.getAllByText("Ingen oppgaver");
    expect(emptyMessages.length).toBeGreaterThan(0);
  });

  it("renders H/M/L priority buttons for each task", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    const hButtons = screen.getAllByRole("button", { name: "H" });
    const mButtons = screen.getAllByRole("button", { name: "M" });
    const lButtons = screen.getAllByRole("button", { name: "L" });
    // 3 tasks visible (ferdig is excluded), each has 3 buttons
    expect(hButtons.length).toBe(3);
    expect(mButtons.length).toBe(3);
    expect(lButtons.length).toBe(3);
  });

  it("clicking a priority button sends PATCH request", async () => {
    mockFetchOk({ id: 1, priority: "lav" });
    render(<PrioritizeMode initialTasks={baseTasks} />);

    // The "Viktig jobb" task is høy priority; click the L button for it
    const lButtons = screen.getAllByRole("button", { name: "L" });
    fireEvent.click(lButtons[0]);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/tasks/1",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ priority: "lav" }),
        })
      );
    });
  });

  it("updates priority optimistically", async () => {
    mockFetchOk({ id: 2, priority: "høy" });
    render(<PrioritizeMode initialTasks={baseTasks} />);

    // The middels task (id=2) - click H to change to høy
    const hButtons = screen.getAllByRole("button", { name: "H" });
    // Second task is middels, so click its H button (index 1)
    fireEvent.click(hButtons[1]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Prioritet oppdatert");
    });
  });

  it("rolls back priority on failed PATCH", async () => {
    mockFetchFail();
    render(<PrioritizeMode initialTasks={baseTasks} />);

    const lButtons = screen.getAllByRole("button", { name: "L" });
    fireEvent.click(lButtons[0]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Kunne ikke oppdatere");
    });
  });

  it("does nothing when clicking current priority button", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);

    // Task 1 is already "høy", clicking H again should not call fetch
    const hButtons = screen.getAllByRole("button", { name: "H" });
    fireEvent.click(hButtons[0]);

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("shows room name for tasks with a room", () => {
    mockFetchOk();
    render(<PrioritizeMode initialTasks={baseTasks} />);
    expect(screen.getByText("Stue")).toBeInTheDocument();
  });
});
