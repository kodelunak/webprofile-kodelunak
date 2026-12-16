import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.ts";

type AdminInput = {
  name: string;
  email: string;
  password: string;
};

function readRequiredAdmin(prefix: "ADMIN1"): AdminInput {
  const name = process.env[`${prefix}_NAME`]?.trim();
  const email = process.env[`${prefix}_EMAIL`]?.trim();
  const password = process.env[`${prefix}_PASSWORD`];

  if (!name || !email || !password) {
    throw new Error(`${prefix}_NAME, ${prefix}_EMAIL, and ${prefix}_PASSWORD must be set.`);
  }

  return { name, email, password };
}

function readOptionalAdmin(): AdminInput | undefined {
  const name = process.env.ADMIN2_NAME?.trim() ?? "";
  const email = process.env.ADMIN2_EMAIL?.trim() ?? "";
  const password = process.env.ADMIN2_PASSWORD ?? "";
  const values = [name, email, password];

  if (values.every((value) => value.length === 0)) {
    return undefined;
  }

  if (values.some((value) => value.length === 0)) {
    throw new Error("ADMIN2_NAME, ADMIN2_EMAIL, and ADMIN2_PASSWORD must all be set or all be empty.");
  }

  return { name, email, password };
}

async function ensureAdmin(id: number, admin: AdminInput): Promise<void> {
  const existingById = await prisma.user.findUnique({ where: { id } });

  if (existingById) {
    if (existingById.email !== admin.email) {
      throw new Error(
        `Seeded admin id ${id} already belongs to ${existingById.email}; refusing to overwrite it.`,
      );
    }

    return;
  }

  const existingByEmail = await prisma.user.findUnique({
    where: { email: admin.email },
  });

  if (existingByEmail) {
    return;
  }

  const passwordHash = await bcrypt.hash(admin.password, 12);

  await prisma.user.create({
    data: {
      id,
      name: admin.name,
      email: admin.email,
      passwordHash,
    },
  });
}

async function main(): Promise<void> {
  const admin1 = readRequiredAdmin("ADMIN1");
  const admin2 = readOptionalAdmin();

  const companyProfile = await prisma.companyProfile.findUnique({
    where: { id: 1 },
  });

  if (!companyProfile) {
    await prisma.companyProfile.create({
      data: { id: 1, name: "KodeLunak" },
    });
  }

  await ensureAdmin(1, admin1);

  if (admin2) {
    await ensureAdmin(2, admin2);
  }
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
