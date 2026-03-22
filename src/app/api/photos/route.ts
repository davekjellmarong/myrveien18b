import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const roomId = searchParams.get("roomId");
  const taskId = searchParams.get("taskId");

  const where: Record<string, unknown> = {};
  if (roomId) where.roomId = parseInt(roomId);
  if (taskId) where.taskId = parseInt(taskId);

  const photos = await prisma.photo.findMany({
    where,
    include: {
      room: true,
      task: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(photos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const photo = await prisma.photo.create({
    data: {
      url: body.url,
      caption: body.caption,
      taskId: body.taskId ? parseInt(body.taskId) : null,
      roomId: body.roomId ? parseInt(body.roomId) : null,
    },
    include: {
      room: true,
      task: true,
    },
  });

  return Response.json(photo, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID mangler" }, { status: 400 });
  }

  await prisma.photo.delete({ where: { id: parseInt(id) } });

  return Response.json({ success: true });
}
