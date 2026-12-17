import { BoundedMap } from "../../shared/bounded-map";
import { NimChatRequest } from "../../types";
import { CatalogAdapterId, MODEL_LIST } from "../catalog";
import {
  ModelAdapter,
  BaseModelAdapter,
  ModelAdapterCapabilityContract,
  isReasoningIsolationExpected,
  resolveReasoningMode,
} from "./base";
import { DeepSeekAdapter } from "./deepseek";
import { InklingAdapter } from "./inkling";
import { KimiAdapter } from "./kimi";
import { LagunaAdapter } from "./laguna";
import { NemotronAdapter } from "./nemotron";
import { NemotronLightningAdapter } from "./nemotron-lightning";
import { NemotronSuperVlAdapter } from "./nemotron-super";
import { MinimaxAdapter } from "./minimax";
import { MistralAdapter } from "./mistral";
import { QwenAdapter } from "./qwen";
import { GlmAdapter } from "./glm";
import { StepfunAdapter } from "./stepfun";

export {
  ModelAdapter,
  NvidiaModelRequestProfile,
  BaseModelAdapter,
  ModelAdapterCapabilityContract,
  ReasoningParameterFormat,
  ToolCallProtocol,
  ReasoningRouting,
  isReasoningIsolationExpected,
  resolveDefaultReasoningMode,
  resolveReasoningMode,
} from "./base";

class DefaultAdapter extends BaseModelAdapter {
  readonly idPattern = /.*/;
}

const deepseekAdapter = new DeepSeekAdapter();
const inklingAdapter = new InklingAdapter();
const kimiAdapter = new KimiAdapter();
const lagunaAdapter = new LagunaAdapter();
const nemotronLightningAdapter = new NemotronLightningAdapter();
const nemotronSuperVlAdapter = new NemotronSuperVlAdapter();
const nemotronAdapter = new NemotronAdapter();
const minimaxAdapter = new MinimaxAdapter();
const mistralAdapter = new MistralAdapter();
const qwenAdapter = new QwenAdapter();
const glmAdapter = new GlmAdapter();
const stepfunAdapter = new StepfunAdapter();

const ADAPTERS_BY_ID: Record<CatalogAdapterId, ModelAdapter> = {
  deepseek: deepseekAdapter,
  inkling: inklingAdapter,
  kimi: kimiAdapter,
  laguna: lagunaAdapter,
  nemotron: nemotronAdapter,
  "nemotron-super-vl": nemotronSuperVlAdapter,
  "nemotron-lightning": nemotronLightningAdapter,
  minimax: minimaxAdapter,
  mistral: mistralAdapter,
  qwen: qwenAdapter,
  glm: glmAdapter,
  stepfun: stepfunAdapter,
};

/** Family regex for uncatalogued successor IDs only. Curated IDs never reach this list. */
const FAMILY_ADAPTERS: ModelAdapter[] = [
  deepseekAdapter,
  inklingAdapter,
  kimiAdapter,
  lagunaAdapter,
  nemotronLightningAdapter,
  nemotronSuperVlAdapter,
  nemotronAdapter,
  minimaxAdapter,
  mistralAdapter,
  qwenAdapter,
  glmAdapter,
  stepfunAdapter,
];

const DEFAULT_ADAPTER = new DefaultAdapter();
const MAX_ADAPTER_CACHE_SIZE = 64;
const adapterCache = new BoundedMap<string, ModelAdapter>(MAX_ADAPTER_CACHE_SIZE);

export function getModelAdapter(modelId: string): ModelAdapter {
  const cached = adapterCache.get(modelId);
  if (cached) {
    return cached;
  }

  const catalogAdapterId = MODEL_LIST[modelId]?.adapter;
  if (catalogAdapterId) {
    const catalogAdapter = ADAPTERS_BY_ID[catalogAdapterId];
    adapterCache.set(modelId, catalogAdapter);
    return catalogAdapter;
  }

  const normalizedModelId = modelId.toLowerCase();
  const matched = FAMILY_ADAPTERS.find((adapter) => adapter.matches(normalizedModelId));
  const result = matched ?? DEFAULT_ADAPTER;
  adapterCache.set(modelId, result);
  return result;
}

/**
 * Turn reasoning off (or to the model's lowest effort when it always thinks)
 * for internal single-shot calls such as summarization and image analysis.
 * Without it the endpoint's own default applies, which is high or max for
 * every curated model, and the reasoning trace can use up the small
 * `max_tokens` budget of those calls before any answer is written.
 */
export function withReasoningOff(request: NimChatRequest): NimChatRequest {
  getModelAdapter(request.model).applyReasoningMode?.(request, "none");
  return request;
}

/**
 * True when the model still generates reasoning tokens even after
 * {@link withReasoningOff} runs — either because its lowest reasoning mode
 * still isolates thinking, or because it ignores off switches (Step 5 Preview).
 * Used to give internal summarization and vision calls a larger `max_tokens`
 * budget so reasoning does not crowd out the answer.
 */
export function modelAlwaysReasons(modelId: string): boolean {
  const adapter = getModelAdapter(modelId);
  const offMode = resolveReasoningMode("none", adapter.supportedReasoningModes);
  return (
    isReasoningIsolationExpected(adapter, "none") ||
    isReasoningIsolationExpected(adapter, offMode) ||
    adapter === stepfunAdapter
  );
}

export function getModelCapabilityContract(modelId: string): ModelAdapterCapabilityContract {
  return getModelAdapter(modelId).getCapabilityContract();
}
