import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const room = await prisma.room.update({
    where: { id: parseInt(id) },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.floor !== undefined && { floor: parseInt(body.floor) }),
      ...(body.description !== undefined && { description: body.description }),
    },
  });

  return Response.json(room);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Unlink tasks from this room before deleting
  await prisma.task.updateMany({
    where: { roomId: parseInt(id) },
    data: { roomId: null },
  });

  await prisma.room.delete({ where: { id: parseInt(id) } });

  return Response.json({ success: true });
}
