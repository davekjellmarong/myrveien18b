import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.shoppingItem.findMany({
    include: {
      task: {
        include: { room: true },
      },
    },
    orderBy: [{ bought: "asc" }, { store: "asc" }, { name: "asc" }],
  });

  return Response.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const item = await prisma.shoppingItem.create({
    data: {
      name: body.name,
      quantity: body.quantity ? parseFloat(body.quantity) : null,
      unit: body.unit,
      estimatedPrice: body.estimatedPrice
        ? parseFloat(body.estimatedPrice)
        : null,
      store: body.store,
      taskId: body.taskId ? parseInt(body.taskId) : null,
    },
    include: {
      task: {
        include: { room: true },
      },
    },
  });

  return Response.json(item, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();

  const item = await prisma.shoppingItem.update({
    where: { id: parseInt(body.id) },
    data: {
      ...(body.bought !== undefined ? { bought: body.bought } : {}),
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.quantity !== undefined
        ? { quantity: parseFloat(body.quantity) }
        : {}),
      ...(body.unit !== undefined ? { unit: body.unit } : {}),
      ...(body.estimatedPrice !== undefined
        ? { estimatedPrice: parseFloat(body.estimatedPrice) }
        : {}),
      ...(body.store !== undefined ? { store: body.store } : {}),
    },
    include: {
      task: {
        include: { room: true },
      },
    },
  });

  return Response.json(item);
}

export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID mangler" }, { status: 400 });
  }

  await prisma.shoppingItem.delete({ where: { id: parseInt(id) } });

  return Response.json({ success: true });
}
