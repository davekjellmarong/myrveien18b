export async function POST() {
  return Response.json(
    { error: "Bildeopplasting ikke tilgjengelig ennå" },
    { status: 501 }
  );
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
