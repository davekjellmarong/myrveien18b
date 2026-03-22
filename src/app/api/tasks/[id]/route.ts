import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    include: {
      room: true,
      photos: true,
      shoppingItems: true,
    },
  });

  if (!task) {
    return Response.json({ error: "Oppgave ikke funnet" }, { status: 404 });
  }

  return Response.json(task);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  let completedAt = undefined;
  if (body.status === "ferdig") {
    completedAt = new Date();
  } else if (body.status !== "ferdig") {
    completedAt = null;
  }

  const task = await prisma.task.update({
    where: { id: parseInt(id) },
    data: {
      title: body.title,
      description: body.description,
      roomId: body.roomId ? parseInt(body.roomId) : null,
      category: body.category,
      priority: body.priority,
      status: body.status,
      notes: body.notes,
      estimatedHours: body.estimatedHours
        ? parseFloat(body.estimatedHours)
        : null,
      actualHours: body.actualHours ? parseFloat(body.actualHours) : null,
      ...(completedAt !== undefined ? { completedAt } : {}),
    },
    include: {
      room: true,
      photos: true,
      shoppingItems: true,
    },
  });

  return Response.json(task);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const updateData: Record<string, unknown> = {};

  if (body.status !== undefined) {
    updateData.status = body.status;
    if (body.status === "ferdig") {
      updateData.completedAt = new Date();
    } else {
      updateData.completedAt = null;
    }
  }

  if (body.title !== undefined) updateData.title = body.title;
  if (body.priority !== undefined) updateData.priority = body.priority;
  if (body.roomId !== undefined) updateData.roomId = body.roomId ? parseInt(body.roomId) : null;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.actualHours !== undefined)
    updateData.actualHours = parseFloat(body.actualHours);

  const task = await prisma.task.update({
    where: { id: parseInt(id) },
    data: updateData,
    include: {
      room: true,
      photos: true,
      shoppingItems: true,
    },
  });

  return Response.json(task);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.photo.deleteMany({ where: { taskId: parseInt(id) } });
  await prisma.shoppingItem.deleteMany({ where: { taskId: parseInt(id) } });
  await prisma.task.delete({ where: { id: parseInt(id) } });

  return Response.json({ success: true });
}
