import { prisma } from "@/lib/prisma";

export async function GET() {
  const rooms = await prisma.room.findMany({
    include: {
      tasks: true,
      photos: true,
    },
    orderBy: [{ floor: "asc" }, { name: "asc" }],
  });

  return Response.json(rooms);
}

export async function POST(request: Request) {
  const body = await request.json();

  const room = await prisma.room.create({
    data: {
      name: body.name,
      floor: parseInt(body.floor),
      description: body.description,
    },
  });

  return Response.json(room, { status: 201 });
}
