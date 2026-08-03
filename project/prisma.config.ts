// Prisma 7 CLI config — provides the database URL for migrations, db push,
// and studio. The runtime client (lib/prisma.ts) uses the @prisma/adapter-pg
// adapter with the same DATABASE_URL.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
