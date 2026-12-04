import * as vscode from "vscode";
import { FALLBACK_MODEL_ID, FALLBACK_VISION_MODEL_ID, MODEL_LIST } from "../models/catalog";
import { warnLog } from "./logging";

/** Settings are read on every request; each distinct warning is logged once. */
const warnedConfigMessages = new Set<string>();

function warnUnknownConfig(message: string): void {
  if (warnedConfigMessages.has(message)) {
    return;
  }
  warnedConfigMessages.add(message);
  warnLog("config", message);
}

/**
 * Validate a configured model id against the curated catalog. Unknown ids
 * (e.g. a manual `settings.json` edit that bypasses the picker enum) fall
 * back to the provided default instead of failing later at request time.
 */
function sanitizeKnownModelId(raw: unknown, fallbackId: string): string {
  // `null` or a number in settings.json bypasses the schema default.
  const id = typeof raw === "string" ? raw.trim() : "";
  if (!id) {
    return fallbackId;
  }
  if (Object.hasOwn(MODEL_LIST, id)) {
    return id;
  }
  warnUnknownConfig(`Unknown model id "${id}" in settings; using "${fallbackId}" instead.`);
  return fallbackId;
}

export interface FallbackConfig {
  readonly enabled: boolean;
  readonly model: string;
  readonly visionModel: string;
  readonly priorityList: string[];
  readonly onTimeout: boolean;
  readonly onFirstTokenTimeout: boolean;
  readonly firstTokenTimeoutSeconds: number | null;
  /** Extra full failover-chain passes after every candidate times out. 0 disables. */
  readonly maxChainRestarts: number;
  readonly showNoticeInChat: boolean;
  readonly notifyUser: boolean;
}

export interface NetworkConfig {
  readonly streamIdleTimeout: number; // in seconds
  readonly maxHttpRetries: number;
  readonly maxEmptyStreamRetries: number;
  readonly maxTotalFetchAttempts: number;
}

export interface ReasoningConfig {
  readonly mode: "none" | "on" | "medium" | "high" | "max";
  /**
   * True when the user set `nvidia-nim.reasoning.mode` at any scope. A model
   * with its own default (Nemotron 3.5 Lightning uses medium) keeps that
   * default until the user picks a mode explicitly.
   */
  readonly explicit: boolean;
}

export interface GenerationConfig {
  readonly temperature: number | null;
  readonly topP: number | null;
  readonly maxOutputTokens: number | null;
  readonly maxRepeatedLines: number;
  readonly maxLoopContinues: number;
}

export interface ToolsConfig {
  readonly maxConsecutiveIdenticalCalls: number;
}

export interface ContextConfig {
  readonly summarizationModel: string;
  readonly safetyMarginPercent: number;
}

export interface UiConfig {
  readonly showStatusBarItem: boolean;
}

export interface DeveloperConfig {
  readonly debugLogging: boolean;
  readonly logStreamChunks: boolean;
  readonly logUserMessages: boolean;
}

export interface NimConfig {
  readonly fallback: FallbackConfig;
  readonly network: NetworkConfig;
  readonly reasoning: ReasoningConfig;
  readonly generation: GenerationConfig;
  readonly tools: ToolsConfig;
  readonly context: ContextConfig;
  readonly ui: UiConfig;
  readonly developer: DeveloperConfig;
}

export const DEFAULT_FALLBACK_CONFIG: FallbackConfig = {
  enabled: true,
  model: FALLBACK_MODEL_ID,
  visionModel: FALLBACK_VISION_MODEL_ID,
  priorityList: [],
  onTimeout: true,
  onFirstTokenTimeout: true,
  firstTokenTimeoutSeconds: null,
  maxChainRestarts: 2,
  showNoticeInChat: true,
  notifyUser: true,
};

export const DEFAULT_NETWORK_CONFIG: NetworkConfig = {
  streamIdleTimeout: 120,
  maxHttpRetries: 3,
  maxEmptyStreamRetries: 2,
  maxTotalFetchAttempts: 6,
};

export const DEFAULT_REASONING_CONFIG: ReasoningConfig = {
  mode: "high",
  explicit: false,
};

export const DEFAULT_GENERATION_CONFIG: GenerationConfig = {
  temperature: null,
  topP: null,
  maxOutputTokens: null,
  maxRepeatedLines: 4,
  maxLoopContinues: 2,
};

export const DEFAULT_TOOLS_CONFIG: ToolsConfig = {
  maxConsecutiveIdenticalCalls: 4,
};

export const DEFAULT_CONTEXT_CONFIG: ContextConfig = {
  summarizationModel: FALLBACK_MODEL_ID,
  safetyMarginPercent: 1.0,
};

export const DEFAULT_UI_CONFIG: UiConfig = {
  showStatusBarItem: true,
};

export const DEFAULT_DEVELOPER_CONFIG: DeveloperConfig = {
  debugLogging: false,
  logStreamChunks: false,
  logUserMessages: false,
};

export class ConfigManager {
  private static getConfiguration(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration("nvidia-nim");
  }

  public static getFallbackConfig(): FallbackConfig {
    const config = this.getConfiguration();
    const enabled = config.get<boolean>("fallback.enabled", DEFAULT_FALLBACK_CONFIG.enabled);
    const model = config.get<string>("fallback.model", DEFAULT_FALLBACK_CONFIG.model);
    const visionModel = config.get<string>(
      "fallback.visionModel",
      DEFAULT_FALLBACK_CONFIG.visionModel,
    );
    const onTimeout = config.get<boolean>("fallback.onTimeout", DEFAULT_FALLBACK_CONFIG.onTimeout);
    const onFirstTokenTimeout = config.get<boolean>(
      "fallback.onFirstTokenTimeout",
      DEFAULT_FALLBACK_CONFIG.onFirstTokenTimeout,
    );
    const rawMaxChainRestarts = config.get<number>(
      "fallback.maxChainRestarts",
      DEFAULT_FALLBACK_CONFIG.maxChainRestarts,
    );
    const maxChainRestarts =
      typeof rawMaxChainRestarts === "number" && Number.isFinite(rawMaxChainRestarts)
        ? Math.max(0, Math.min(5, Math.round(rawMaxChainRestarts)))
        : DEFAULT_FALLBACK_CONFIG.maxChainRestarts;
    const rawFirstTokenTimeout = config.get<number | null>(
      "fallback.firstTokenTimeoutSeconds",
      null,
    );
    const firstTokenTimeoutSeconds =
      typeof rawFirstTokenTimeout === "number" &&
      Number.isFinite(rawFirstTokenTimeout) &&
      rawFirstTokenTimeout >= 5 &&
      rawFirstTokenTimeout <= 3600
        ? rawFirstTokenTimeout
        : null;
    const showNoticeInChat = config.get<boolean>(
      "fallback.showNoticeInChat",
      DEFAULT_FALLBACK_CONFIG.showNoticeInChat,
    );
    const notifyUser = config.get<boolean>(
      "fallback.notifyUser",
      DEFAULT_FALLBACK_CONFIG.notifyUser,
    );
    const rawPriorityList = config.get<unknown>("fallback.priorityList", []);
    const priorityList = Array.isArray(rawPriorityList)
      ? rawPriorityList
          .filter((id): id is string => typeof id === "string")
          .map((id) => id.trim())
          .filter((id) => id.length > 0)
          .filter((id) => {
            if (Object.hasOwn(MODEL_LIST, id)) {
              return true;
            }
            warnUnknownConfig(`Unknown model id "${id}" in fallback.priorityList; skipping.`);
            return false;
          })
      : [];

    return {
      enabled,
      model: sanitizeKnownModelId(model, DEFAULT_FALLBACK_CONFIG.model),
      visionModel: sanitizeKnownModelId(visionModel, DEFAULT_FALLBACK_CONFIG.visionModel),
      priorityList,
      onTimeout,
      onFirstTokenTimeout,
      firstTokenTimeoutSeconds,
      maxChainRestarts,
      showNoticeInChat,
      notifyUser,
    };
  }

  public static getNetworkConfig(): NetworkConfig {
    const config = this.getConfiguration();
    const rawTimeout = config.get<number>(
      "network.streamIdleTimeout",
      DEFAULT_NETWORK_CONFIG.streamIdleTimeout,
    );
    const streamIdleTimeout =
      typeof rawTimeout === "number" && Number.isFinite(rawTimeout)
        ? Math.max(15, Math.min(3600, Math.round(rawTimeout)))
        : DEFAULT_NETWORK_CONFIG.streamIdleTimeout;

    const rawHttpRetries = config.get<number>(
      "network.maxHttpRetries",
      DEFAULT_NETWORK_CONFIG.maxHttpRetries,
    );
    const maxHttpRetries =
      typeof rawHttpRetries === "number" && Number.isFinite(rawHttpRetries)
        ? Math.max(0, Math.min(10, Math.round(rawHttpRetries)))
        : DEFAULT_NETWORK_CONFIG.maxHttpRetries;

    const rawEmptyRetries = config.get<number>(
      "network.maxEmptyStreamRetries",
      DEFAULT_NETWORK_CONFIG.maxEmptyStreamRetries,
    );
    const maxEmptyStreamRetries =
      typeof rawEmptyRetries === "number" && Number.isFinite(rawEmptyRetries)
        ? Math.max(0, Math.min(5, Math.round(rawEmptyRetries)))
        : DEFAULT_NETWORK_CONFIG.maxEmptyStreamRetries;

    const rawTotalAttempts = config.get<number>(
      "network.maxTotalFetchAttempts",
      DEFAULT_NETWORK_CONFIG.maxTotalFetchAttempts,
    );
    const maxTotalFetchAttempts =
      typeof rawTotalAttempts === "number" && Number.isFinite(rawTotalAttempts)
        ? Math.max(2, Math.min(30, Math.round(rawTotalAttempts)))
        : DEFAULT_NETWORK_CONFIG.maxTotalFetchAttempts;

    return {
      streamIdleTimeout,
      maxHttpRetries,
      maxEmptyStreamRetries,
      maxTotalFetchAttempts,
    };
  }

  public static getReasoningConfig(): ReasoningConfig {
    const config = this.getConfiguration();
    const rawMode = config.get<string>("reasoning.mode", DEFAULT_REASONING_CONFIG.mode);
    const validModes: Array<ReasoningConfig["mode"]> = ["none", "on", "medium", "high", "max"];
    const valid = validModes.includes(rawMode as ReasoningConfig["mode"]);
    const mode = valid ? (rawMode as ReasoningConfig["mode"]) : DEFAULT_REASONING_CONFIG.mode;
    const inspected = config.inspect?.<string>("reasoning.mode");
    const explicit =
      valid &&
      [
        inspected?.globalValue,
        inspected?.workspaceValue,
        inspected?.workspaceFolderValue,
        inspected?.globalLanguageValue,
        inspected?.workspaceLanguageValue,
        inspected?.workspaceFolderLanguageValue,
      ].some((value) => value !== undefined);

    return {
      mode,
      explicit,
    };
  }

  public static getGenerationConfig(): GenerationConfig {
    const config = this.getConfiguration();
    const rawTemp = config.get<number | null>("generation.temperature", null);
    const temperature =
      typeof rawTemp === "number" && Number.isFinite(rawTemp)
        ? Math.max(0, Math.min(2.0, rawTemp))
        : null;

    const rawTopP = config.get<number | null>("generation.topP", null);
    const topP =
      typeof rawTopP === "number" && Number.isFinite(rawTopP)
        ? Math.max(0.01, Math.min(1.0, rawTopP))
        : null;

    const rawMaxTokens = config.get<number | null>("generation.maxOutputTokens", null);
    const maxOutputTokens =
      typeof rawMaxTokens === "number" && Number.isFinite(rawMaxTokens) && rawMaxTokens >= 128
        ? Math.min(262144, Math.round(rawMaxTokens))
        : null;

    const rawMaxRepeatedLines = config.get<number>(
      "generation.maxRepeatedLines",
      DEFAULT_GENERATION_CONFIG.maxRepeatedLines,
    );
    const maxRepeatedLines =
      typeof rawMaxRepeatedLines === "number" && Number.isFinite(rawMaxRepeatedLines)
        ? Math.max(0, Math.min(50, Math.round(rawMaxRepeatedLines)))
        : DEFAULT_GENERATION_CONFIG.maxRepeatedLines;

    const rawMaxLoopContinues = config.get<number>(
      "generation.maxLoopContinues",
      DEFAULT_GENERATION_CONFIG.maxLoopContinues,
    );
    const maxLoopContinues =
      typeof rawMaxLoopContinues === "number" && Number.isFinite(rawMaxLoopContinues)
        ? Math.max(0, Math.min(8, Math.round(rawMaxLoopContinues)))
        : DEFAULT_GENERATION_CONFIG.maxLoopContinues;

    return {
      temperature,
      topP,
      maxOutputTokens,
      maxRepeatedLines,
      maxLoopContinues,
    };
  }

  public static getToolsConfig(): ToolsConfig {
    const config = this.getConfiguration();
    const rawMaxConsecutiveIdenticalCalls = config.get<number>(
      "tools.maxConsecutiveIdenticalCalls",
      DEFAULT_TOOLS_CONFIG.maxConsecutiveIdenticalCalls,
    );
    const maxConsecutiveIdenticalCalls =
      typeof rawMaxConsecutiveIdenticalCalls === "number" &&
      Number.isFinite(rawMaxConsecutiveIdenticalCalls)
        ? Math.max(0, Math.min(20, Math.round(rawMaxConsecutiveIdenticalCalls)))
        : DEFAULT_TOOLS_CONFIG.maxConsecutiveIdenticalCalls;

    return {
      maxConsecutiveIdenticalCalls,
    };
  }

  public static getContextConfig(): ContextConfig {
    const config = this.getConfiguration();
    const summarizationModel = config.get<string>(
      "context.summarizationModel",
      DEFAULT_CONTEXT_CONFIG.summarizationModel,
    );
    const rawMargin = config.get<number>(
      "context.safetyMarginPercent",
      DEFAULT_CONTEXT_CONFIG.safetyMarginPercent,
    );
    const safetyMarginPercent =
      typeof rawMargin === "number" && Number.isFinite(rawMargin)
        ? Math.max(0, Math.min(10.0, rawMargin))
        : DEFAULT_CONTEXT_CONFIG.safetyMarginPercent;

    return {
      summarizationModel: sanitizeKnownModelId(
        summarizationModel,
        DEFAULT_CONTEXT_CONFIG.summarizationModel,
      ),
      safetyMarginPercent,
    };
  }

  public static getUiConfig(): UiConfig {
    const config = this.getConfiguration();
    const showStatusBarItem = config.get<boolean>(
      "ui.showStatusBarItem",
      DEFAULT_UI_CONFIG.showStatusBarItem,
    );
    return {
      showStatusBarItem,
    };
  }

  public static getDeveloperConfig(): DeveloperConfig {
    const config = this.getConfiguration();
    const debugLogging = config.get<boolean>(
      "developer.debugLogging",
      DEFAULT_DEVELOPER_CONFIG.debugLogging,
    );
    const logStreamChunks = config.get<boolean>(
      "developer.logStreamChunks",
      DEFAULT_DEVELOPER_CONFIG.logStreamChunks,
    );
    const logUserMessages = config.get<boolean>(
      "developer.logUserMessages",
      DEFAULT_DEVELOPER_CONFIG.logUserMessages,
    );
    return {
      debugLogging,
      logStreamChunks: logStreamChunks ?? DEFAULT_DEVELOPER_CONFIG.logStreamChunks,
      logUserMessages: logUserMessages ?? DEFAULT_DEVELOPER_CONFIG.logUserMessages,
    };
  }

  public static getNimConfig(): NimConfig {
    return {
      fallback: this.getFallbackConfig(),
      network: this.getNetworkConfig(),
      reasoning: this.getReasoningConfig(),
      generation: this.getGenerationConfig(),
      tools: this.getToolsConfig(),
      context: this.getContextConfig(),
      ui: this.getUiConfig(),
      developer: this.getDeveloperConfig(),
    };
  }
}

/**
 * Calculate a dynamic safety margin that scales with context window size.
 * Small windows get a fixed 4096-token margin; large windows (≥256K) get
 * safetyMarginPercent (default 1%) of the window to account for estimation
 * variance and hidden prompt content. Pass `customPercent` explicitly from a
 * per-turn config snapshot so a mid-turn settings edit cannot change the
 * budget math; callers without a snapshot (picker/fallback presentation)
 * may omit it.
 */
export function calculateSafetyMargin(
  contextWindow: number,
  safetyMarginPercent: number = DEFAULT_CONTEXT_CONFIG.safetyMarginPercent,
): number {
  if (contextWindow >= 256_000) {
    return Math.max(4096, Math.ceil(contextWindow * (safetyMarginPercent / 100)));
  }
  return 4096;
}
