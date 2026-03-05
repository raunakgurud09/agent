import type { ActionRequest } from "../types/index.js";

export type SafetyDecision = {
  allowed: boolean;
  requiresConfirmation: boolean;
  reason: string;
  risk: "low" | "medium" | "high";
};

const blockedPatterns = [/\brm\s+-rf\b/i, /:\(\)\s*\{\s*:\|:&\s*\};:/, /\bmkfs\b/i, /\bdd\s+if=/i];

function hasBlockedPattern(command: string): boolean {
  return blockedPatterns.some((pattern) => pattern.test(command));
}

export function evaluateSafety(action: ActionRequest): SafetyDecision {
  if (action.type === "respond") {
    return {
      allowed: true,
      requiresConfirmation: false,
      reason: "Text response only",
      risk: "low"
    };
  }

  if (action.type === "open_url") {
    const url = String(action.input.url ?? "");
    if (!/^https?:\/\//i.test(url)) {
      return {
        allowed: false,
        requiresConfirmation: false,
        reason: "Only http/https URLs are allowed",
        risk: "medium"
      };
    }

    return {
      allowed: true,
      requiresConfirmation: false,
      reason: "Safe browser open action",
      risk: "low"
    };
  }

  if (action.type === "run_shell") {
    const command = String(action.input.command ?? "").trim();

    if (!command) {
      return {
        allowed: false,
        requiresConfirmation: false,
        reason: "Missing shell command",
        risk: "low"
      };
    }

    if (hasBlockedPattern(command)) {
      return {
        allowed: false,
        requiresConfirmation: false,
        reason: "Command contains blocked pattern",
        risk: "high"
      };
    }

    if (action.dryRun) {
      return {
        allowed: true,
        requiresConfirmation: false,
        reason: "Dry run mode enabled",
        risk: "medium"
      };
    }

    const autoApprove = process.env.AGENT_AUTO_APPROVE_RISKY === "true";
    return {
      allowed: autoApprove,
      requiresConfirmation: !autoApprove,
      reason: autoApprove
        ? "Risk accepted by AGENT_AUTO_APPROVE_RISKY=true"
        : "Shell execution requires explicit approval",
      risk: "high"
    };
  }

  return {
    allowed: false,
    requiresConfirmation: false,
    reason: "Unknown action type",
    risk: "high"
  };
}
