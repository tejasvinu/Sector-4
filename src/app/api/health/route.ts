import { getConfiguredEnvStatus } from "@/lib/env";
import { getDatabaseHealth } from "@/lib/mongodb";
import { pingOpenF1 } from "@/lib/openf1";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  const envStatus = getConfiguredEnvStatus();

  const [mongodb, openf1] = await Promise.all([getDatabaseHealth(), pingOpenF1()]);

  const allHealthy = mongodb.ok && openf1.ok;
  const anyHealthy = mongodb.ok || openf1.ok;
  const status = allHealthy ? "ok" : anyHealthy ? "degraded" : "down";

  return Response.json(
    {
      status,
      checkedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
      environment: envStatus,
      services: {
        mongodb,
        openf1,
      },
    },
    {
      status: allHealthy ? 200 : 503,
    },
  );
}
