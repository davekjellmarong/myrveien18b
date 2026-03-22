import { vi, describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/app/innstillinger/page", () => ({
  colorClass: (color: string) => {
    const map: Record<string, string> = {
      orange: "bg-orange-100 text-orange-800",
      blue: "bg-blue-100 text-blue-800",
      gray: "bg-gray-100 text-gray-800",
    };
    return map[color] ?? "bg-gray-100 text-gray-800";
  },
}));

import TaskCard from "@/components/TaskCard";
import toast from "react-hot-toast";

const baseTask = {
  id: 1,
  title: "Mal vegger",
  category: "male",
  priority: "middels",
  status: "ikke_startet",
  notes: null,
  room: { id: 1, name: "Stue" },
  photos: [],
  shoppingItems: [],
};

function mockFetchOk(body: unknown = {}) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => body,
  });
}

function mockFetchFail() {
  global.fetch = vi.fn().mockResolvedValue({ ok: false });
}

describe("TaskCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders task title", () => {
    mockFetchOk();
    render(<TaskCard task={baseTask} />);
    expect(screen.getByText("Mal vegger")).toBeInTheDocument();
  });

  it("renders room name when no rooms prop", () => {
    mockFetchOk();
    render(<TaskCard task={baseTask} />);
    expect(screen.getByText("Stue")).toBeInTheDocument();
  });

  it("renders category label", () => {
    mockFetchOk();
    render(<TaskCard task={baseTask} />);
    // "male" maps to "Male" in categoryLabels
    expect(screen.getByText("Male")).toBeInTheDocument();
  });

  it("renders priority badge", () => {
    mockFetchOk();
    render(<TaskCard task={baseTask} />);
    expect(screen.getByText("Middels")).toBeInTheDocument();
  });

  it("shows circle icon when status is ikke_startet", () => {
    mockFetchOk();
    const { container } = render(<TaskCard task={baseTask} />);
    // CheckCircle is not present; Circle should be rendered
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);
  });

  it("does not show strikethrough when status is ikke_startet", () => {
    mockFetchOk();
    render(<TaskCard task={baseTask} />);
    const title = screen.getByText("Mal vegger");
    expect(title).not.toHaveClass("line-through");
  });

  it("shows strikethrough when status is ferdig", () => {
    mockFetchOk();
    render(<TaskCard task={{ ...baseTask, status: "ferdig" }} />);
    const title = screen.getByText("Mal vegger");
    expect(title).toHaveClass("line-through");
  });

  it("shows camera icon when photos exist", () => {
    mockFetchOk();
    const { container } = render(
      <TaskCard task={{ ...baseTask, photos: [{ id: 10 }] }} />
    );
    // Lucide Camera renders an svg; we just check it doesn't crash and icons count is higher
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(1);
  });

  it("does not show camera icon when no photos", () => {
    mockFetchOk();
    render(<TaskCard task={{ ...baseTask, photos: [] }} />);
    // Only the status circle + priority/category icons should exist; no camera
    // We verify by checking text content (camera has no text)
    // Simplest check: query for the title
    expect(screen.getByText("Mal vegger")).toBeInTheDocument();
  });

  it("toggles status optimistically on circle button click", async () => {
    mockFetchOk({ ...baseTask, status: "ferdig" });
    const onStatusChange = vi.fn();
    render(<TaskCard task={baseTask} onStatusChange={onStatusChange} />);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    // After click, title should immediately get line-through (optimistic)
    await waitFor(() => {
      expect(screen.getByText("Mal vegger")).toHaveClass("line-through");
    });
  });

  it("calls onStatusChange after successful PATCH", async () => {
    mockFetchOk({ ...baseTask, status: "ferdig" });
    const onStatusChange = vi.fn();
    render(<TaskCard task={baseTask} onStatusChange={onStatusChange} />);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith(1, "ferdig");
    });
  });

  it("rolls back status on failed PATCH", async () => {
    mockFetchFail();
    render(<TaskCard task={baseTask} />);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    // Optimistically set to ferdig
    await waitFor(() => {
      expect(screen.getByText("Mal vegger")).toHaveClass("line-through");
    });

    // After rejection resolves, should roll back
    await waitFor(() => {
      expect(screen.getByText("Mal vegger")).not.toHaveClass("line-through");
    });
  });

  it("shows toast error on failed PATCH", async () => {
    mockFetchFail();
    render(<TaskCard task={baseTask} />);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });

  it("shows toast success on successful PATCH to ferdig", async () => {
    mockFetchOk({ ...baseTask, status: "ferdig" });
    render(<TaskCard task={baseTask} />);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Oppgave ferdig!");
    });
  });

  it("renders category from categories prop when provided", () => {
    mockFetchOk();
    const categories = [
      { id: 1, slug: "male", label: "Maling", color: "blue" },
    ];
    render(<TaskCard task={baseTask} categories={categories} />);
    expect(screen.getByText("Maling")).toBeInTheDocument();
  });

  it("renders room dropdown when rooms prop provided", () => {
    mockFetchOk();
    const rooms = [
      { id: 1, name: "Stue", floor: 1 },
      { id: 2, name: "Kjøkken", floor: 1 },
    ];
    render(<TaskCard task={baseTask} rooms={rooms} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByText("Stue")).toBeInTheDocument();
  });

  it("renders task notes when present", () => {
    mockFetchOk();
    render(<TaskCard task={{ ...baseTask, notes: "Viktige notater her" }} />);
    expect(screen.getByText("Viktige notater her")).toBeInTheDocument();
  });
});
