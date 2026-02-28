export type PlanName = "Free" | "Pro" | "Enterprise";

export interface Plan {
  id: number;
  name: PlanName;
  monthlyQuota: number;
}

export interface ApiKey {
  id: string;
  planId: number;
  createdAt: Date;
}

export interface ApiKeyWithPlan {
  id: string;
  plan: Plan;
}

export interface UsageStats {
  apiKeyId: string;
  planName: PlanName;
  usage: number;
  quota: number;
  remaining: number;
  resetAt: string;
}

export const DEFAULT_PLAN_QUOTAS: Record<PlanName, number> = {
  Free: 1000,
  Pro: 10000,
  Enterprise: 100000
};
