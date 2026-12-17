import type { NvidiaModelSummary } from "../types";

export interface NormalizedNvidiaModel {
  id: string;
  displayName: string;
  contextWindow: number;
  maxOutputTokens: number;
  supportsTools: boolean;
  supportsVision: boolean;
}

/**
 * Curated model capabilities are deliberately explicit.  A missing field is
 * treated as a catalog authoring error instead of silently inheriting a broad
 * API default that may expose unsupported tools or images.
 */
export interface NvidiaModelCatalogEntry {
  displayName: string;
  contextWindow: number;
  maxOutputTokens: number;
  supportsTools: boolean;
  supportsVision: boolean;
  /** Adapter registry key. Family regex is only used for uncatalogued IDs. */
  adapter: CatalogAdapterId;
  /**
   * Day NVIDIA retires the model, as `YYYY-MM-DD` (UTC). The model picker
   * shows a countdown to it. Read straight from MODEL_LIST at picker time,
   * so it is left out of getCatalogDigest() and needs no cache bump.
   */
  deprecationDate?: string;
  /**
   * Most images hosted NIM accepts in one request, counted across the whole
   * history; older images over the cap are replaced with a text note. Read
   * straight from MODEL_LIST per request, so it is left out of
   * getCatalogDigest() and needs no cache bump.
   */
  maxImagesPerRequest?: number;
}

export type CatalogAdapterId =
  | "deepseek"
  | "inkling"
  | "kimi"
  | "laguna"
  | "nemotron"
  | "nemotron-super-vl"
  | "nemotron-lightning"
  | "minimax"
  | "mistral"
  | "qwen"
  | "glm"
  | "stepfun";

export const MODEL_LIST: Record<string, NvidiaModelCatalogEntry> = {
  "nvidia/nemotron-3-ultra-550b-a55b": {
    displayName: "Nemotron 3 Ultra",
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    supportsTools: true,
    supportsVision: false,
    adapter: "nemotron",
  },
  "nvidia/nemotron-3.5-lightning-30b-a3b": {
    displayName: "Nemotron 3.5 Lightning",
    contextWindow: 1000000,
    maxOutputTokens: 32768,
    supportsTools: true,
    supportsVision: false,
    adapter: "nemotron-lightning",
  },
  "nvidia/nemotron-3.5-super-vl-120b-a12b": {
    displayName: "Nemotron 3.5 Super VL",
    contextWindow: 1048576,
    maxOutputTokens: 131072,
    supportsTools: true,
    supportsVision: true,
    adapter: "nemotron-super-vl",
    maxImagesPerRequest: 13,
  },
  "minimaxai/minimax-m3.1-flash": {
    displayName: "MiniMax M3.1 Flash",
    contextWindow: 262144,
    maxOutputTokens: 65536,
    supportsTools: true,
    supportsVision: true,
    adapter: "minimax",
    maxImagesPerRequest: 8,
  },
  "moonshotai/kimi-k3.1-pro": {
    displayName: "Kimi K3.1 Pro",
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    supportsTools: true,
    supportsVision: true,
    adapter: "kimi",
    // Hosted probe 2026-11-18: 10 images pass, an 11th anywhere in the
    // history returns 422 "input rejected by content safety screening".
    maxImagesPerRequest: 10,
  },
  "poolside/laguna-xs-2.1": {
    displayName: "Laguna XS 2.1",
    contextWindow: 262144,
    maxOutputTokens: 65536,
    supportsTools: true,
    supportsVision: false,
    adapter: "laguna",
  },
  "qwen/qwen4-35b-a3b": {
    displayName: "Qwen 4 35B A3B",
    contextWindow: 1048576,
    maxOutputTokens: 131072,
    supportsTools: true,
    supportsVision: true,
    adapter: "qwen",
    // Hosted probe 2026-12-17: 4 images pass (single-turn and across history),
    // a 5th returns 422 "input rejected by content safety screening".
    maxImagesPerRequest: 4,
  },
  "z-ai/glm-5.3-flash": {
    displayName: "GLM 5.3 Flash",
    contextWindow: 1048576,
    maxOutputTokens: 131072,
    supportsTools: true,
    supportsVision: true,
    adapter: "glm",
  },
  "stepfun-ai/step-5-preview": {
    displayName: "Step 5 Preview",
    contextWindow: 1048576,
    maxOutputTokens: 262144,
    supportsTools: true,
    supportsVision: true,
    adapter: "stepfun",
    maxImagesPerRequest: 8,
  },
  "thinkingmachines/inkling-2-small": {
    displayName: "Inkling 2 Small",
    contextWindow: 1048576,
    maxOutputTokens: 131072,
    supportsTools: true,
    supportsVision: true,
    adapter: "inkling",
    // Hosted probe 2026-12-04: 4 images pass (single-turn and across history),
    // a 5th returns 422 "input rejected by content safety screening".
    maxImagesPerRequest: 4,
  },
  "thinkingmachines/inkling-2-mini": {
    displayName: "Inkling 2 Mini",
    contextWindow: 1048576,
    maxOutputTokens: 131072,
    supportsTools: true,
    supportsVision: true,
    adapter: "inkling",
    // Build.nvidia.com OpenAPI schema documents a 4-image combined limit;
    // hosted probe 2026-12-11 confirmed 5 images return 422
    // "input rejected by content safety screening".
    maxImagesPerRequest: 4,
  },
};

export const FALLBACK_MODEL_ID = "nvidia/nemotron-3.5-lightning-30b-a3b";
export const FALLBACK_VISION_MODEL_ID = "nvidia/nemotron-3.5-super-vl-120b-a12b";

/**
 * Stable digest of the curated catalog: sorted ids plus every curated field.
 * Must change whenever any of those fields changes, because cached model lists
 * are normalized against MODEL_LIST at fetch time and would otherwise stay stale.
 */
export function getCatalogDigest(): string {
  const canonical = Object.keys(MODEL_LIST)
    .sort()
    .map((id) => {
      const entry = MODEL_LIST[id];
      return [
        id,
        entry.displayName,
        entry.contextWindow,
        entry.maxOutputTokens,
        entry.supportsTools,
        entry.supportsVision,
        entry.adapter,
      ].join("|");
    })
    .join("\n");

  let hash = 0x811c9dc5;
  for (let index = 0; index < canonical.length; index += 1) {
    hash ^= canonical.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export interface FallbackModelSelectionOptions {
  configuredFallbackModelId?: string;
  configuredVisionFallbackModelId?: string;
  requiresVision?: boolean;
  /** Ordered fallback candidates tried before the configured single models. */
  priorityList?: string[];
  /** Models already attempted in this request's failover chain. */
  triedModelIds?: string[];
}

/**
 * Resolves the next failover candidate. Candidate order:
 * priorityList entries, then the configured text fallback, then the
 * configured vision fallback; unknown, already-tried, and the currently
 * failing model are skipped. Vision requests additionally require
 * supportsVision, with a last-resort sweep over any remaining vision model.
 * Text requests last-resort over any remaining model.
 */
export function getFallbackModel(
  currentModelId: string,
  availableModels: NormalizedNvidiaModel[],
  options?: FallbackModelSelectionOptions,
): NormalizedNvidiaModel | undefined {
  const {
    configuredFallbackModelId,
    configuredVisionFallbackModelId,
    requiresVision = false,
    priorityList,
    triedModelIds,
  } = options ?? {};

  const excluded = new Set<string>([currentModelId, ...(triedModelIds ?? [])]);
  const orderedCandidateIds: string[] = [];
  const pushCandidate = (candidateId: string | undefined): void => {
    const trimmed = typeof candidateId === "string" ? candidateId.trim() : "";
    if (trimmed.length === 0 || orderedCandidateIds.includes(trimmed)) {
      return;
    }
    orderedCandidateIds.push(trimmed);
  };
  for (const candidateId of priorityList ?? []) {
    pushCandidate(candidateId);
  }
  // Legacy contract: text requests default to FALLBACK_MODEL_ID and never
  // consider the vision slot; vision requests keep their dedicated chain.
  if (!requiresVision) {
    pushCandidate(configuredFallbackModelId ?? FALLBACK_MODEL_ID);
  } else {
    pushCandidate(configuredFallbackModelId);
    pushCandidate(configuredVisionFallbackModelId ?? FALLBACK_VISION_MODEL_ID);
  }

  for (const candidateId of orderedCandidateIds) {
    if (excluded.has(candidateId)) {
      continue;
    }
    const candidate = availableModels.find((m) => m.id === candidateId);
    if (!candidate) {
      continue;
    }
    if (requiresVision && !candidate.supportsVision) {
      continue;
    }
    return candidate;
  }

  if (requiresVision) {
    return availableModels.find((m) => m.supportsVision && !excluded.has(m.id));
  }
  return availableModels.find((m) => !excluded.has(m.id));
}

export function normalizeNvidiaModels(models: NvidiaModelSummary[]): NormalizedNvidiaModel[] {
  const seenIds = new Set<string>();
  const normalizedModels: NormalizedNvidiaModel[] = [];

  for (const model of models) {
    if (seenIds.has(model.id) || !Object.hasOwn(MODEL_LIST, model.id)) {
      continue;
    }
    seenIds.add(model.id);
    normalizedModels.push(normalizeNvidiaModel(model));
  }

  return normalizedModels;
}

export function isNormalizedNvidiaModel(value: unknown): value is NormalizedNvidiaModel {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Partial<NormalizedNvidiaModel>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.displayName === "string" &&
    candidate.displayName.length > 0 &&
    typeof candidate.contextWindow === "number" &&
    Number.isFinite(candidate.contextWindow) &&
    candidate.contextWindow > 0 &&
    typeof candidate.maxOutputTokens === "number" &&
    Number.isFinite(candidate.maxOutputTokens) &&
    candidate.maxOutputTokens > 0 &&
    typeof candidate.supportsTools === "boolean" &&
    typeof candidate.supportsVision === "boolean"
  );
}

function normalizeNvidiaModel(model: NvidiaModelSummary): NormalizedNvidiaModel {
  const override = MODEL_LIST[model.id];
  return {
    id: model.id,
    displayName: override.displayName,
    contextWindow: override.contextWindow,
    maxOutputTokens: override.maxOutputTokens,
    supportsTools: override.supportsTools,
    supportsVision: override.supportsVision,
  };
}
