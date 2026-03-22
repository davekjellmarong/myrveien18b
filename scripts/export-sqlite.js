// Run this BEFORE switching schema to postgresql
// Usage: node scripts/export-sqlite.js
// Output: scripts/export.json

const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  console.log("Exporting data from SQLite...");

  const [categories, rooms, tasks, photos, shoppingItems] = await Promise.all([
    prisma.category.findMany(),
    prisma.room.findMany(),
    prisma.task.findMany(),
    prisma.photo.findMany(),
    prisma.shoppingItem.findMany(),
  ]);

  const data = { categories, rooms, tasks, photos, shoppingItems };

  const outPath = path.join(__dirname, "export.json");
  fs.writeFileSync(outPath, JSON.stringify(data, null, 2));

  console.log(`Exported:`);
  console.log(`  categories:    ${categories.length}`);
  console.log(`  rooms:         ${rooms.length}`);
  console.log(`  tasks:         ${tasks.length}`);
  console.log(`  photos:        ${photos.length}`);
  console.log(`  shoppingItems: ${shoppingItems.length}`);
  console.log(`Written to ${outPath}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
