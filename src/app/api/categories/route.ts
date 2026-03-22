import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { label: "asc" } });
  return Response.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json();
  const slug = body.label.toLowerCase().trim().replace(/\s+/g, "-");
  const category = await prisma.category.create({
    data: { slug, label: body.label.trim(), color: body.color ?? "gray" },
  });
  return Response.json(category, { status: 201 });
}
