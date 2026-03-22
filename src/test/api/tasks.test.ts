import { vi, describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    task: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    photo: {
      deleteMany: vi.fn(),
    },
    shoppingItem: {
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { GET, POST } from "@/app/api/tasks/route";
import {
  GET as GET_BY_ID,
  PATCH,
  DELETE,
} from "@/app/api/tasks/[id]/route";

const mockTask = {
  id: 1,
  title: "Test oppgave",
  description: null,
  category: "bygg",
  priority: "høy",
  status: "ikke_startet",
  notes: null,
  roomId: null,
  room: null,
  photos: [],
  shoppingItems: [],
  createdAt: new Date("2024-01-01"),
  completedAt: null,
  estimatedHours: null,
  actualHours: null,
};

function makeRequest(
  method: string,
  body?: unknown,
  searchParams?: Record<string, string>
): NextRequest {
  const url = new URL("http://localhost:3000/api/tasks");
  if (searchParams) {
    Object.entries(searchParams).forEach(([k, v]) =>
      url.searchParams.set(k, v)
    );
  }
  return new NextRequest(url.toString(), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

function makeIdRequest(
  method: string,
  id: string,
  body?: unknown
): NextRequest {
  const url = new URL(`http://localhost:3000/api/tasks/${id}`);
  return new NextRequest(url.toString(), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("GET /api/tasks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns array of tasks", async () => {
    (prisma.task.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      mockTask,
    ]);

    const req = makeRequest("GET");
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data[0].title).toBe("Test oppgave");
  });

  it("filters by roomId when provided", async () => {
    (prisma.task.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);

    const req = makeRequest("GET", undefined, { roomId: "5" });
    await GET(req);

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ roomId: 5 }),
      })
    );
  });

  it("filters by category when provided", async () => {
    (prisma.task.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);

    const req = makeRequest("GET", undefined, { category: "bygg" });
    await GET(req);

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ category: "bygg" }),
      })
    );
  });

  it("filters by status when provided", async () => {
    (prisma.task.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);

    const req = makeRequest("GET", undefined, { status: "ferdig" });
    await GET(req);

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: "ferdig" }),
      })
    );
  });
});

describe("POST /api/tasks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a task with correct fields and returns 201", async () => {
    const newTask = {
      ...mockTask,
      id: 2,
      title: "Ny oppgave",
      category: "male",
      priority: "middels",
    };
    (prisma.task.create as ReturnType<typeof vi.fn>).mockResolvedValue(newTask);

    const req = makeRequest("POST", {
      title: "Ny oppgave",
      category: "male",
      priority: "middels",
    });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.title).toBe("Ny oppgave");
    expect(prisma.task.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: "Ny oppgave",
          category: "male",
          priority: "middels",
          status: "ikke_startet",
        }),
      })
    );
  });

  it("parses roomId as integer", async () => {
    (prisma.task.create as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeRequest("POST", {
      title: "Task",
      roomId: "3",
      category: "bygg",
      priority: "lav",
    });
    await POST(req);

    expect(prisma.task.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ roomId: 3 }),
      })
    );
  });

  it("sets status to ikke_startet by default", async () => {
    (prisma.task.create as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeRequest("POST", { title: "Task", category: "bygg", priority: "lav" });
    await POST(req);

    expect(prisma.task.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: "ikke_startet" }),
      })
    );
  });
});

describe("GET /api/tasks/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns task when found", async () => {
    (prisma.task.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeIdRequest("GET", "1");
    const res = await GET_BY_ID(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.id).toBe(1);
  });

  it("returns 404 when task not found", async () => {
    (prisma.task.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(
      null
    );

    const req = makeIdRequest("GET", "999");
    const res = await GET_BY_ID(req, {
      params: Promise.resolve({ id: "999" }),
    });
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBeDefined();
  });
});

describe("PATCH /api/tasks/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates status to ferdig and sets completedAt", async () => {
    const updatedTask = {
      ...mockTask,
      status: "ferdig",
      completedAt: new Date(),
    };
    (prisma.task.update as ReturnType<typeof vi.fn>).mockResolvedValue(
      updatedTask
    );

    const req = makeIdRequest("PATCH", "1", { status: "ferdig" });
    const res = await PATCH(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "ferdig",
          completedAt: expect.any(Date),
        }),
      })
    );
  });

  it("clears completedAt when status is ikke_startet", async () => {
    (prisma.task.update as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeIdRequest("PATCH", "1", { status: "ikke_startet" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "ikke_startet",
          completedAt: null,
        }),
      })
    );
  });

  it("updates priority", async () => {
    (prisma.task.update as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockTask,
      priority: "lav",
    });

    const req = makeIdRequest("PATCH", "1", { priority: "lav" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ priority: "lav" }),
      })
    );
  });

  it("updates roomId as integer", async () => {
    (prisma.task.update as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockTask,
      roomId: 7,
    });

    const req = makeIdRequest("PATCH", "1", { roomId: "7" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ roomId: 7 }),
      })
    );
  });

  it("sets roomId to null when empty string is passed", async () => {
    (prisma.task.update as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeIdRequest("PATCH", "1", { roomId: "" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ roomId: null }),
      })
    );
  });
});

describe("DELETE /api/tasks/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes photos, shoppingItems and then the task", async () => {
    (prisma.photo.deleteMany as ReturnType<typeof vi.fn>).mockResolvedValue({
      count: 2,
    });
    (
      prisma.shoppingItem.deleteMany as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ count: 1 });
    (prisma.task.delete as ReturnType<typeof vi.fn>).mockResolvedValue(
      mockTask
    );

    const req = makeIdRequest("DELETE", "1");
    const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(prisma.photo.deleteMany).toHaveBeenCalledWith({
      where: { taskId: 1 },
    });
    expect(prisma.shoppingItem.deleteMany).toHaveBeenCalledWith({
      where: { taskId: 1 },
    });
    expect(prisma.task.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(data.success).toBe(true);
  });
});
