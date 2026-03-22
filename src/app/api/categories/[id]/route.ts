import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: {
      ...(body.label !== undefined && { label: body.label }),
      ...(body.color !== undefined && { color: body.color }),
    },
  });
  return Response.json(category);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cat = await prisma.category.findUnique({ where: { id: parseInt(id) } });
  if (!cat) return Response.json({ error: "Not found" }, { status: 404 });
  // Move tasks in this category to "annet"
  await prisma.task.updateMany({ where: { category: cat.slug }, data: { category: "annet" } });
  await prisma.category.delete({ where: { id: parseInt(id) } });
  return Response.json({ success: true });
}
