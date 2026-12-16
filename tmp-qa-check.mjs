import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const p = new PrismaClient();
const users = await p.user.findMany({
  select: {
    username: true,
    role: true,
    active: true,
    canRegisterDevices: true,
    passwordHash: true,
  },
});
for (const x of users) {
  console.log(
    JSON.stringify({
      username: x.username,
      role: x.role,
      active: x.active,
      canReg: x.canRegisterDevices,
      worker123: await bcrypt.compare("worker123", x.passwordHash),
      admin123: await bcrypt.compare("admin123", x.passwordHash),
    })
  );
}
await p.$disconnect();
