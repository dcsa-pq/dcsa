import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return;
  }
  if (typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
    return;
  }
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function getArgValue(flag) {
  const prefix = `${flag}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : null;
}

async function main() {
  loadEnvLocal();
  const vite = await createServer({
    resolve: {
      alias: {
        "@": path.resolve(process.cwd(), "src"),
      },
    },
    server: { middlewareMode: true },
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const { createAdminServiceClient } = await vite.ssrLoadModule("/src/lib/supabase/server.ts");
    const { seedCampusContent, ensureAdminUserAllowlist } = await vite.ssrLoadModule(
      "/src/lib/cms/seed.ts"
    );

    const adminClient = createAdminServiceClient();
    const result = await seedCampusContent(adminClient);
    console.log("CMS seed summary:", JSON.stringify(result, null, 2));

    const adminEmail = getArgValue("--admin-email");
    if (adminEmail) {
      const linkResult = await ensureAdminUserAllowlist(adminClient, adminEmail);
      console.log(linkResult.message);
    }
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error("Failed to seed CMS:", err instanceof Error ? err.message : err);
  process.exit(1);
});
