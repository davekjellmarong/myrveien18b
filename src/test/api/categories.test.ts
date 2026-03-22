import { vi, describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    category: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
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
import { GET, POST } from "@/app/api/categories/route";
import { PATCH, DELETE } from "@/app/api/categories/[id]/route";

const mockCategory = {
  id: 1,
  slug: "bygg",
  label: "Bygg",
  color: "orange",
};

function makeRequest(method: string, body?: unknown): Request {
  return new Request("http://localhost:3000/api/categories", {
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
  const url = new URL(`http://localhost:3000/api/categories/${id}`);
  return new NextRequest(url.toString(), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("GET /api/categories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns categories ordered by label", async () => {
    const categories = [
      { ...mockCategory, id: 1, slug: "bygg", label: "Bygg" },
      { ...mockCategory, id: 2, slug: "male", label: "Male" },
    ];
    (
      prisma.category.findMany as ReturnType<typeof vi.fn>
    ).mockResolvedValue(categories);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(2);
    expect(prisma.category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { label: "asc" } })
    );
  });

  it("returns empty array when no categories", async () => {
    (
      prisma.category.findMany as ReturnType<typeof vi.fn>
    ).mockResolvedValue([]);

    const res = await GET();
    const data = await res.json();

    expect(data).toEqual([]);
  });
});

describe("POST /api/categories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a category with slug derived from label", async () => {
    const created = { ...mockCategory, id: 2, slug: "ny-kategori", label: "Ny Kategori" };
    (
      prisma.category.create as ReturnType<typeof vi.fn>
    ).mockResolvedValue(created);

    const req = makeRequest("POST", { label: "Ny Kategori", color: "blue" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(prisma.category.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          slug: "ny-kategori",
          label: "Ny Kategori",
          color: "blue",
        }),
      })
    );
  });

  it("trims and lowercases label to form slug", async () => {
    (
      prisma.category.create as ReturnType<typeof vi.fn>
    ).mockResolvedValue(mockCategory);

    const req = makeRequest("POST", { label: "  Stor Jobb  ", color: "red" });
    await POST(req);

    expect(prisma.category.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          slug: "stor-jobb",
          label: "Stor Jobb",
        }),
      })
    );
  });

  it("defaults color to gray when not provided", async () => {
    (
      prisma.category.create as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockCategory, color: "gray" });

    const req = makeRequest("POST", { label: "Test" });
    await POST(req);

    expect(prisma.category.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ color: "gray" }),
      })
    );
  });
});

describe("PATCH /api/categories/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates label", async () => {
    (
      prisma.category.update as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockCategory, label: "Oppdatert" });

    const req = makeIdRequest("PATCH", "1", { label: "Oppdatert" });
    const res = await PATCH(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(prisma.category.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({ label: "Oppdatert" }),
      })
    );
  });

  it("updates color", async () => {
    (
      prisma.category.update as ReturnType<typeof vi.fn>
    ).mockResolvedValue({ ...mockCategory, color: "purple" });

    const req = makeIdRequest("PATCH", "1", { color: "purple" });
    await PATCH(req, { params: Promise.resolve({ id: "1" }) });

    expect(prisma.category.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ color: "purple" }),
      })
    );
  });
});

describe("DELETE /api/categories/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("moves tasks to annet and deletes category", async () => {
    (
      prisma.category.findUnique as ReturnType<typeof vi.fn>
    ).mockResolvedValue(mockCategory);
    (prisma.task.updateMany as ReturnType<typeof vi.fn>).mockResolvedValue({
      count: 5,
    });
    (
      prisma.category.delete as ReturnType<typeof vi.fn>
    ).mockResolvedValue(mockCategory);

    const req = makeIdRequest("DELETE", "1");
    const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) });
    const data = await res.json();

    expect(prisma.task.updateMany).toHaveBeenCalledWith({
      where: { category: "bygg" },
      data: { category: "annet" },
    });
    expect(prisma.category.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(data.success).toBe(true);
  });

  it("returns 404 when category not found", async () => {
    (
      prisma.category.findUnique as ReturnType<typeof vi.fn>
    ).mockResolvedValue(null);

    const req = makeIdRequest("DELETE", "999");
    const res = await DELETE(req, {
      params: Promise.resolve({ id: "999" }),
    });
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBeDefined();
    expect(prisma.category.delete).not.toHaveBeenCalled();
  });
});
