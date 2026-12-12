import "dotenv/config";
import { initializeSchema } from "./schema";
import { seedDatabaseIfEmpty } from "./seed";
import { getPool } from "./pool";

async function runSeed() {
  try {
    await initializeSchema();
    await seedDatabaseIfEmpty();
    console.log("[Seed CLI] Database schema & seed verified successfully.");
    await getPool().end();
    process.exit(0);
  } catch (err) {
    console.error("[Seed CLI] Error:", err);
    process.exit(1);
  }
}

runSeed();
