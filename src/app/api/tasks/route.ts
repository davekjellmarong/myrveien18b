import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const roomId = searchParams.get("roomId");
  const category = searchParams.get("category");
  const priority = searchParams.get("priority");
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (roomId) where.roomId = parseInt(roomId);
  if (category) where.category = category;
  if (priority) where.priority = priority;
  if (status) where.status = status;

  const tasks = await prisma.task.findMany({
    where,
    include: {
      room: true,
      photos: true,
      shoppingItems: true,
    },
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
  });

  return Response.json(tasks);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const task = await prisma.task.create({
    data: {
      title: body.title,
      description: body.description,
      roomId: body.roomId ? parseInt(body.roomId) : null,
      category: body.category,
      priority: body.priority,
      status: body.status ?? "ikke_startet",
      notes: body.notes,
      estimatedHours: body.estimatedHours
        ? parseFloat(body.estimatedHours)
        : null,
      actualHours: body.actualHours ? parseFloat(body.actualHours) : null,
    },
    include: {
      room: true,
      photos: true,
      shoppingItems: true,
    },
  });

  return Response.json(task, { status: 201 });
}
