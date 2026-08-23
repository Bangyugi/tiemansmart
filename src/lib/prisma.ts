import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Avoid creating multiple PrismaClient instances in development (hot reload)
const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined };

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.warn("⚠️ DATABASE_URL not defined.");
    return new PrismaClient({ adapter: new PrismaPg(new pg.Pool()) });
  }

  const pool = new pg.Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
