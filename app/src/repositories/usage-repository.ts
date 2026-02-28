import { randomUUID } from "node:crypto";
import { pgPool } from "../infra/postgres.js";
import {
  ApiKeyWithPlan,
  DEFAULT_PLAN_QUOTAS,
  Plan,
  PlanName
} from "../domain/types.js";

export class UsageRepository {
  async init(): Promise<void> {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS plans (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        monthly_quota INTEGER NOT NULL
      );
    `);

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS usage_monthly (
        api_key_id TEXT NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
        month_start DATE NOT NULL,
        usage BIGINT NOT NULL,
        PRIMARY KEY (api_key_id, month_start)
      );
    `);

    for (const [name, quota] of Object.entries(DEFAULT_PLAN_QUOTAS)) {
      await pgPool.query(
        `
          INSERT INTO plans (name, monthly_quota)
          VALUES ($1, $2)
          ON CONFLICT (name)
          DO UPDATE SET monthly_quota = EXCLUDED.monthly_quota;
        `,
        [name, quota]
      );
    }
  }

  async createApiKey(planName: PlanName): Promise<{ apiKeyId: string; planName: PlanName }> {
    const planRes = await pgPool.query<{ id: number }>(
      "SELECT id FROM plans WHERE name = $1",
      [planName]
    );

    if (planRes.rowCount === 0) {
      throw new Error(`Plan not found: ${planName}`);
    }

    const apiKeyId = randomUUID();
    await pgPool.query("INSERT INTO api_keys (id, plan_id) VALUES ($1, $2)", [
      apiKeyId,
      planRes.rows[0].id
    ]);

    return { apiKeyId, planName };
  }

  async getApiKeyWithPlan(apiKeyId: string): Promise<ApiKeyWithPlan | null> {
    const result = await pgPool.query<{
      api_key_id: string;
      plan_id: number;
      plan_name: PlanName;
      monthly_quota: number;
    }>(
      `
        SELECT
          ak.id AS api_key_id,
          p.id AS plan_id,
          p.name AS plan_name,
          p.monthly_quota
        FROM api_keys ak
        JOIN plans p ON p.id = ak.plan_id
        WHERE ak.id = $1;
      `,
      [apiKeyId]
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];
    const plan: Plan = {
      id: row.plan_id,
      name: row.plan_name,
      monthlyQuota: row.monthly_quota
    };

    return {
      id: row.api_key_id,
      plan
    };
  }

  async getUsageForMonth(apiKeyId: string, monthStart: string): Promise<number> {
    const result = await pgPool.query<{ usage: string }>(
      `
        SELECT usage
        FROM usage_monthly
        WHERE api_key_id = $1 AND month_start = $2;
      `,
      [apiKeyId, monthStart]
    );

    if (result.rowCount === 0) {
      return 0;
    }

    return Number(result.rows[0].usage);
  }

  async setUsageForMonth(apiKeyId: string, monthStart: string, usage: number): Promise<void> {
    await pgPool.query(
      `
        INSERT INTO usage_monthly (api_key_id, month_start, usage)
        VALUES ($1, $2, $3)
        ON CONFLICT (api_key_id, month_start)
        DO UPDATE SET usage = EXCLUDED.usage;
      `,
      [apiKeyId, monthStart, usage]
    );
  }
}
