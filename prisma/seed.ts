import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create rooms
  const stue = await prisma.room.create({
    data: { name: "Stue", floor: 1, description: "Stue 1. etasje" },
  });
  const spisestue = await prisma.room.create({
    data: { name: "Spisestue", floor: 1, description: "Spisestue (åpen plan)" },
  });
  const kjokken = await prisma.room.create({
    data: { name: "Kjøkken", floor: 1, description: "Kjøkken 1. etasje" },
  });
  const lekeromKontor1 = await prisma.room.create({
    data: {
      name: "Rom (lekerom/kontor)",
      floor: 1,
      description: "Lekerom/kontor 1. etasje",
    },
  });
  const entre = await prisma.room.create({
    data: { name: "Entré", floor: 1, description: "Entré 1. etasje" },
  });
  const gang1 = await prisma.room.create({
    data: { name: "Gang", floor: 1, description: "Gang 1. etasje" },
  });
  const wcBad = await prisma.room.create({
    data: { name: "WC/Bad", floor: 1, description: "WC/Bad 1. etasje" },
  });
  const terrasse = await prisma.room.create({
    data: { name: "Terrasse", floor: 1, description: "Terrasse" },
  });
  const soveromDaweli = await prisma.room.create({
    data: {
      name: "Soverom Daweli",
      floor: 2,
      description: "Master bedroom 2. etasje",
    },
  });
  const soveromKids = await prisma.room.create({
    data: { name: "Soverom kids", floor: 2, description: "Barnerom 2. etasje" },
  });
  const lekeromKontor2 = await prisma.room.create({
    data: {
      name: "Lekerom/Kontor",
      floor: 2,
      description: "Lekerom/kontor 2. etasje",
    },
  });
  const gang2 = await prisma.room.create({
    data: { name: "Gang 2. etasje", floor: 2, description: "Gang 2. etasje" },
  });
  const bad2 = await prisma.room.create({
    data: { name: "Bad", floor: 2, description: "Bad 2. etasje" },
  });

  // Create tasks
  const tasks = [
    // Strøm
    {
      title: "Stikkontakter kids rom",
      category: "strøm",
      priority: "høy",
      roomId: soveromKids.id,
      status: "ikke_startet",
    },
    {
      title: "Lysbryter kids rom",
      category: "strøm",
      priority: "høy",
      roomId: soveromKids.id,
      status: "ikke_startet",
    },
    // Bygg
    {
      title: "Bygge rekkverk 2. etasje",
      category: "bygg",
      priority: "høy",
      roomId: gang2.id,
      status: "ikke_startet",
    },
    {
      title: "Dekke mellomrom ny/gammel vegg kontor",
      category: "bygg",
      priority: "middels",
      roomId: lekeromKontor2.id,
      status: "ikke_startet",
    },
    {
      title: "Legge gulv soverom Daweli",
      category: "bygg",
      priority: "middels",
      roomId: soveromDaweli.id,
      status: "ikke_startet",
    },
    {
      title: "Legge gulv gang 2. etasje",
      category: "bygg",
      priority: "middels",
      roomId: gang2.id,
      status: "ikke_startet",
    },
    {
      title: "Lister soverom kids",
      category: "bygg",
      priority: "lav",
      roomId: soveromKids.id,
      status: "ikke_startet",
    },
    // Male
    {
      title: "Dør soverom kids",
      category: "male",
      priority: "høy",
      roomId: soveromKids.id,
      status: "ikke_startet",
    },
    {
      title: "Dør soverom/kontor",
      category: "male",
      priority: "høy",
      roomId: lekeromKontor2.id,
      status: "ikke_startet",
    },
    {
      title: "Soverom Daweli andre strøk",
      category: "male",
      priority: "middels",
      roomId: soveromDaweli.id,
      status: "ikke_startet",
    },
    {
      title: "Tak mellomgang andre strøk",
      category: "male",
      priority: "middels",
      roomId: gang2.id,
      status: "ikke_startet",
    },
    {
      title: "Male kontor",
      category: "male",
      priority: "middels",
      roomId: lekeromKontor2.id,
      status: "ikke_startet",
    },
    {
      title: "Male gang 2. etasje",
      category: "male",
      priority: "middels",
      roomId: gang2.id,
      status: "ikke_startet",
    },
    {
      title: "Male lister soverom kids",
      category: "male",
      priority: "lav",
      roomId: soveromKids.id,
      status: "ikke_startet",
    },
    // Småting
    {
      title: "Dørhåndtak lekerom",
      category: "småting",
      priority: "lav",
      roomId: lekeromKontor2.id,
      status: "ikke_startet",
    },
    {
      title: "Dørterksel lekerom",
      category: "småting",
      priority: "lav",
      roomId: lekeromKontor2.id,
      status: "ikke_startet",
    },
    // Kjøp
    {
      title: "Avtrekksvifte bad 1. etasje",
      category: "kjøp",
      priority: "middels",
      roomId: wcBad.id,
      status: "ikke_startet",
    },
    {
      title: "Kjøpe benk bad 1. etasje",
      category: "kjøp",
      priority: "middels",
      roomId: wcBad.id,
      status: "ikke_startet",
    },
    // Rydding
    {
      title: "Kaste søppel",
      category: "rydding",
      priority: "høy",
      roomId: null,
      status: "ikke_startet",
    },
    {
      title: "Vaske hele huset",
      category: "rydding",
      priority: "lav",
      roomId: null,
      status: "ikke_startet",
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }

  console.log("Seed completed!");
  console.log(`Created ${tasks.length} tasks and 13 rooms`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
