// Run this AFTER switching schema to postgresql and running: npx prisma migrate deploy
// Usage: node scripts/import-postgres.js
// Requires: scripts/export.json (created by export-sqlite.js)

const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  const dataPath = path.join(__dirname, "export.json");
  if (!fs.existsSync(dataPath)) {
    console.error("export.json not found — run export-sqlite.js first");
    process.exit(1);
  }

  const { categories, rooms, tasks, photos, shoppingItems } = JSON.parse(
    fs.readFileSync(dataPath, "utf8")
  );

  console.log("Importing to PostgreSQL...");

  // Import in order: Category → Room → Task → Photo → ShoppingItem
  for (const row of categories) {
    await prisma.category.create({ data: row });
  }
  console.log(`  categories:    ${categories.length}`);

  for (const row of rooms) {
    await prisma.room.create({
      data: {
        id:          row.id,
        name:        row.name,
        floor:       row.floor,
        description: row.description,
        createdAt:   new Date(row.createdAt),
        updatedAt:   new Date(row.updatedAt),
      },
    });
  }
  console.log(`  rooms:         ${rooms.length}`);

  for (const row of tasks) {
    await prisma.task.create({
      data: {
        id:             row.id,
        title:          row.title,
        description:    row.description,
        roomId:         row.roomId,
        category:       row.category,
        priority:       row.priority,
        status:         row.status,
        notes:          row.notes,
        imageUrls:      row.imageUrls,
        estimatedHours: row.estimatedHours,
        actualHours:    row.actualHours,
        completedAt:    row.completedAt ? new Date(row.completedAt) : null,
        createdAt:      new Date(row.createdAt),
        updatedAt:      new Date(row.updatedAt),
      },
    });
  }
  console.log(`  tasks:         ${tasks.length}`);

  for (const row of photos) {
    await prisma.photo.create({
      data: {
        id:        row.id,
        taskId:    row.taskId,
        roomId:    row.roomId,
        url:       row.url,
        caption:   row.caption,
        createdAt: new Date(row.createdAt),
      },
    });
  }
  console.log(`  photos:        ${photos.length}`);

  for (const row of shoppingItems) {
    await prisma.shoppingItem.create({
      data: {
        id:             row.id,
        name:           row.name,
        quantity:       row.quantity,
        unit:           row.unit,
        estimatedPrice: row.estimatedPrice,
        bought:         row.bought,
        store:          row.store,
        taskId:         row.taskId,
        createdAt:      new Date(row.createdAt),
        updatedAt:      new Date(row.updatedAt),
      },
    });
  }
  console.log(`  shoppingItems: ${shoppingItems.length}`);

  console.log("\nDone! Now run these in Supabase SQL Editor to reset sequences:");
  console.log(`SELECT setval('"Category_id_seq"',     (SELECT COALESCE(MAX(id), 1) FROM "Category"));`);
  console.log(`SELECT setval('"Room_id_seq"',         (SELECT COALESCE(MAX(id), 1) FROM "Room"));`);
  console.log(`SELECT setval('"Task_id_seq"',         (SELECT COALESCE(MAX(id), 1) FROM "Task"));`);
  console.log(`SELECT setval('"Photo_id_seq"',        (SELECT COALESCE(MAX(id), 1) FROM "Photo"));`);
  console.log(`SELECT setval('"ShoppingItem_id_seq"', (SELECT COALESCE(MAX(id), 1) FROM "ShoppingItem"));`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
