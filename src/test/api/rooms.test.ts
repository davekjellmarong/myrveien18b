import { vi, describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    room: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    task: {
      updateMany: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { GET, POST } from "@/app/api/rooms/route";
import { PATCH, DELETE } from "@/app/api/rooms/[id]/route";

const mockRoom = {
  id: 1,
  name: "Stue",
  floor: 1,
  description: "Stor stue",
  tasks: [],
  photos: [],
};

function makeRequest(method: string, body?: unknown): Request {
  return new Request("http://localhost:3000/api/rooms", {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

function makeIdRequest(method: string, id: string, body?: unknown): NextRequest {
  const url = new URL(`http://localhost:3000/api/rooms/${id}`);
  return new NextRequest(url.toString(), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("GET /api/rooms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns rooms ordered by floor", async () => {
    const rooms = [
      { ...mockRoom, id: 1, name: "Stue", floor: 1 },
      { ...mockRoom, id: 2, name: "Soverom", floor: 2 },
    ];
    (prisma.room.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(rooms);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(2);
    expect(prisma.room.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: expect.arrayContaining([{ floor: "asc" }]),
      })
    );
  });

  it("returns empty array when no rooms", async () => {
    (prisma.room.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);

    const res = await GET();
    const data = await res.json();

    expect(data).toEqual([]);
  });
});

describe("POST /api/rooms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a room and returns 201", async () => {
    (prisma.room.create as ReturnType<typeof vi.fn>).mockResolvedValue(mockRoom);

    const req = makeRequest("POST", {
      name: "Stue",
      floor: "1",
      description: "Stor stue",
    });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.name).toBe("Stue");
    expect(prisma.room.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "Stue",
          floor: 1,
          description: "Stor stue",
        }),
      })
    );
  });

  it("parses floor as integer", async () => {
    (prisma.room.create as ReturnType<typeof vi.fn>).mockResolvedValue(mockRoom);

    const req = makeRequest("POST", { name: "Kjeller", floor: "0" });
    await POST(req);

    expect(prisma.room.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ floor: 0 }),
      })
    );
  });
});

describe("PATCH /api/rooms/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates room name", async () => {
    const updated = { ...mockRoom, name: "Stue oppdatert" };
    (prisma.room.update as ReturnType<typeof vi.fn>).mockResolvedValue(updated);

    const req = makeIdRequest("PATCH", "1", { name: "Stue oppdatert" });
    const res = await PATCH(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.name).toBe("Stue oppdatert");
    expect(prisma.room.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({ name: "Stue oppdatert" }),
      })
    );
  });

  it("updates floor as integer", async () => {
    (prisma.room.update as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockRoom,
      floor: 2,
    });

    const req = makeIdRequest("PATCH", "1", { floor: "2" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.room.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ floor: 2 }),
      })
    );
  });

  it("updates description", async () => {
    (prisma.room.update as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockRoom,
      description: "Ny beskrivelse",
    });

    const req = makeIdRequest("PATCH", "1", { description: "Ny beskrivelse" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.room.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ description: "Ny beskrivelse" }),
      })
    );
  });
});

describe("DELETE /api/rooms/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("unlinks tasks and deletes the room", async () => {
    (prisma.task.updateMany as ReturnType<typeof vi.fn>).mockResolvedValue({
      count: 3,
    });
    (prisma.room.delete as ReturnType<typeof vi.fn>).mockResolvedValue(mockRoom);

    const req = makeIdRequest("DELETE", "1");
    const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(prisma.task.updateMany).toHaveBeenCalledWith({
      where: { roomId: 1 },
      data: { roomId: null },
    });
    expect(prisma.room.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(data.success).toBe(true);
  });
});
