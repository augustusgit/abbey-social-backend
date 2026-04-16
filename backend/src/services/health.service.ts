import { prisma } from "../db/prisma";

export const healthService = {
  async getHealth() {
    await prisma.$queryRaw`SELECT 1`;
    return {
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString()
    };
  }
};
