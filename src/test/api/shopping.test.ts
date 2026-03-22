import { vi, describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    shoppingItem: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { GET, POST, PATCH, DELETE } from "@/app/api/shopping/route";

const mockItem = {
  id: 1,
  name: "Maling",
  quantity: 2,
  unit: "liter",
  estimatedPrice: 150,
  store: "Maxbo",
  bought: false,
  taskId: 1,
  task: {
    id: 1,
    title: "Test oppgave",
    room: { id: 1, name: "Stue" },
  },
};

function makeRequest(
  method: string,
  body?: unknown,
  searchParams?: Record<string, string>
): NextRequest {
  const url = new URL("http://localhost:3000/api/shopping");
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

describe("GET /api/shopping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns all shopping items", async () => {
    (
      prisma.shoppingItem.findMany as ReturnType<typeof vi.fn>
    ).mockResolvedValue([mockItem]);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data[0].name).toBe("Maling");
  });

  it("orders by bought, store, name", async () => {
    (
      prisma.shoppingItem.findMany as ReturnType<typeof vi.fn>
    ).mockResolvedValue([]);

    await GET();

    expect(prisma.shoppingItem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ bought: "asc" }, { store: "asc" }, { name: "asc" }],
      })
    );
  });
});

describe("POST /api/shopping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a shopping item and returns 201", async () => {
    (
      prisma.shoppingItem.create as ReturnType<typeof vi.fn>
    ).mockResolvedValue(mockItem);

    const req = makeRequest("POST", {
      name: "Maling",
      quantity: "2",
      unit: "liter",
      estimatedPrice: "150",
      store: "Maxbo",
      taskId: "1",
    });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.name).toBe("Maling");
    expect(prisma.shoppingItem.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "Maling",
          quantity: 2,
          unit: "liter",
          estimatedPrice: 150,
          store: "Maxbo",
          taskId: 1,
        }),
      })
    );
  });

  it("handles null optional fields", async () => {
    (
      prisma.shoppingItem.create as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockItem, quantity: null, estimatedPrice: null, taskId: null });

    const req = makeRequest("POST", { name: "Skruer" });
    await POST(req);

    expect(prisma.shoppingItem.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          quantity: null,
          estimatedPrice: null,
          taskId: null,
        }),
      })
    );
  });
});

describe("PATCH /api/shopping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("marks item as bought", async () => {
    (
      prisma.shoppingItem.update as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockItem, bought: true });

    const req = makeRequest("PATCH", { id: 1, bought: true });
    const res = await PATCH(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(prisma.shoppingItem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({ bought: true }),
      })
    );
  });

  it("updates item name", async () => {
    (
      prisma.shoppingItem.update as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockItem, name: "Hvit maling" });

    const req = makeRequest("PATCH", { id: 1, name: "Hvit maling" });
    await PATCH(req);

    expect(prisma.shoppingItem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ name: "Hvit maling" }),
      })
    );
  });

  it("updates store", async () => {
    (
      prisma.shoppingItem.update as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockItem, store: "Byggmax" });

    const req = makeRequest("PATCH", { id: 1, store: "Byggmax" });
    await PATCH(req);

    expect(prisma.shoppingItem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ store: "Byggmax" }),
      })
    );
  });
});

describe("DELETE /api/shopping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes item by id from search params", async () => {
    (
      prisma.shoppingItem.delete as ReturnType<typeof vi.fn>
    ).mockResolvedValue(mockItem);

    const req = makeRequest("DELETE", undefined, { id: "1" });
    const res = await DELETE(req);
    const data = await res.json();

    expect(prisma.shoppingItem.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
    expect(data.success).toBe(true);
  });

  it("returns 400 when id is missing", async () => {
    const req = makeRequest("DELETE");
    const res = await DELETE(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBeDefined();
    expect(prisma.shoppingItem.delete).not.toHaveBeenCalled();
  });
});
