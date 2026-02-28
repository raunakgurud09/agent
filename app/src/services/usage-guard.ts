import { redis } from "../infra/redis.js";
import { NotFoundError, QuotaExceededError, ValidationError } from "../domain/errors.js";
import { UsageStats } from "../domain/types.js";
import { UsageRepository } from "../repositories/usage-repository.js";

function getMonthStart(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
}

function getNextMonthStart(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}

function secondsUntil(date: Date): number {
  return Math.max(1, Math.ceil((date.getTime() - Date.now()) / 1000));
}

function usageCacheKey(apiKeyId: string, monthStart: string): string {
  return `usage:${apiKeyId}:${monthStart}`;
}

export class UsageGuard {
  constructor(private readonly repo: UsageRepository) {}

  async createApiKey(planName: string): Promise<{ apiKeyId: string; planName: string }> {
    if (!["Free", "Pro", "Enterprise"].includes(planName)) {
      throw new ValidationError("planName must be one of Free, Pro, Enterprise");
    }

    return this.repo.createApiKey(planName as "Free" | "Pro" | "Enterprise");
  }

  async consume(apiKeyId: string, units = 1): Promise<{ usage: number; remaining: number }> {
    if (!apiKeyId) {
      throw new ValidationError("apiKeyId is required");
    }
    if (!Number.isInteger(units) || units <= 0) {
      throw new ValidationError("units must be a positive integer");
    }

    const key = await this.repo.getApiKeyWithPlan(apiKeyId);
    if (!key) {
      throw new NotFoundError("API key not found");
    }

    const monthStart = getMonthStart();
    const nextMonth = getNextMonthStart();
    const cacheKey = usageCacheKey(apiKeyId, monthStart);

    let usage: number;

    try {
      usage = await redis.incrby(cacheKey, units);

      const ttl = await redis.ttl(cacheKey);
      if (ttl < 0) {
        await redis.expire(cacheKey, secondsUntil(nextMonth));
      }

      if (usage > key.plan.monthlyQuota) {
        await redis.decrby(cacheKey, units);
        throw new QuotaExceededError("Monthly quota exceeded");
      }
    } catch (error) {
      if (error instanceof QuotaExceededError) {
        throw error;
      }

      const currentDbUsage = await this.repo.getUsageForMonth(apiKeyId, monthStart);
      const nextUsage = currentDbUsage + units;

      if (nextUsage > key.plan.monthlyQuota) {
        throw new QuotaExceededError("Monthly quota exceeded");
      }

      usage = nextUsage;
    }

    await this.repo.setUsageForMonth(apiKeyId, monthStart, usage);

    return {
      usage,
      remaining: Math.max(0, key.plan.monthlyQuota - usage)
    };
  }

  async getStats(apiKeyId: string): Promise<UsageStats> {
    if (!apiKeyId) {
      throw new ValidationError("apiKeyId is required");
    }

    const key = await this.repo.getApiKeyWithPlan(apiKeyId);
    if (!key) {
      throw new NotFoundError("API key not found");
    }

    const monthStart = getMonthStart();
    const nextMonth = getNextMonthStart();
    const cacheKey = usageCacheKey(apiKeyId, monthStart);

    let usage = 0;

    try {
      const cached = await redis.get(cacheKey);
      if (cached !== null) {
        usage = Number(cached);
      } else {
        usage = await this.repo.getUsageForMonth(apiKeyId, monthStart);
      }
    } catch {
      usage = await this.repo.getUsageForMonth(apiKeyId, monthStart);
    }

    return {
      apiKeyId,
      planName: key.plan.name,
      usage,
      quota: key.plan.monthlyQuota,
      remaining: Math.max(0, key.plan.monthlyQuota - usage),
      resetAt: nextMonth.toISOString()
    };
  }
}
