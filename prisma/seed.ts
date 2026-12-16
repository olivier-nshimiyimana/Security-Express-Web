import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminUsername = process.env.ADMIN_USERNAME ?? "admin";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  const adminName = process.env.ADMIN_NAME ?? "Dispatch Admin";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: adminName,
      role: "ADMIN",
      active: true,
      canRegisterDevices: true,
      passwordHash: adminPasswordHash,
    },
    create: {
      username: adminUsername,
      name: adminName,
      role: "ADMIN",
      canRegisterDevices: true,
      passwordHash: adminPasswordHash,
    },
  });

  const workerPasswordHash = await bcrypt.hash("worker123", 10);
  await prisma.user.upsert({
    where: { username: "field.worker" },
    update: {
      name: "Field Worker",
      role: "WORKER",
      active: true,
      canRegisterDevices: true,
      passwordHash: workerPasswordHash,
    },
    create: {
      username: "field.worker",
      name: "Field Worker",
      role: "WORKER",
      canRegisterDevices: true,
      passwordHash: workerPasswordHash,
    },
  });

  const stationA = await prisma.station.upsert({
    where: { id: "seed-station-lub-centre" },
    update: {},
    create: {
      id: "seed-station-lub-centre",
      name: "Lubumbashi Centre",
      area: "Lubumbashi",
      primaryPhone: "+243819999001",
      backupPhone: "+243819999002",
      status: "ACTIVE",
      notes: "Main downtown patrol desk",
    },
  });

  const stationB = await prisma.station.upsert({
    where: { id: "seed-station-lub-sud" },
    update: {},
    create: {
      id: "seed-station-lub-sud",
      name: "Lubumbashi Sud",
      area: "Lubumbashi",
      primaryPhone: "+243819999011",
      backupPhone: "+243819999012",
      status: "ACTIVE",
      notes: "Southern backup desk",
    },
  });

  const admin = await prisma.user.findUniqueOrThrow({ where: { username: adminUsername } });

  await prisma.device.upsert({
    where: { deviceId: "LUB-HOME-0042" },
    update: {},
    create: {
      deviceId: "LUB-HOME-0042",
      simNumber: "+243810000042",
      ownerName: "Résidence M. Kabanga",
      landmark: "Av. Lumumba N°42, Portail Bleu",
      lat: -11.660942,
      lon: 27.479418,
      stationId: stationA.id,
      reviewStatus: "APPROVED",
      createdById: admin.id,
      confirmedById: admin.id,
      confirmedAt: new Date(),
    },
  });

  await prisma.device.upsert({
    where: { deviceId: "TEST-BOX-01" },
    update: {},
    create: {
      deviceId: "TEST-BOX-01",
      simNumber: "+250780000001",
      ownerName: "Prototype Banc d'Essai",
      landmark: "Kibenga, Kigali (Test)",
      lat: -1.9441,
      lon: 30.0619,
      stationId: stationB.id,
      reviewStatus: "APPROVED",
      createdById: admin.id,
      confirmedById: admin.id,
      confirmedAt: new Date(),
    },
  });

  console.log("Seed complete:", {
    admin: adminUsername,
    worker: "field.worker",
    stations: [stationA.name, stationB.name],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
