import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

// Tránh tình trạng tạo nhiều instance của PrismaClient trong môi trường development (hot reload)
const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined };

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;
  
  // Trả về mock PrismaClient nếu không có DATABASE_URL (ví dụ trong lúc build hoặc chưa cấu hình)
  if (!connectionString) {
    console.warn("⚠️ DATABASE_URL chưa được cấu hình. Sử dụng mock/lazy initialization.");
    return new PrismaClient();
  }

  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  
  return new PrismaClient({ adapter });
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
