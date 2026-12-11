const DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const CURATED_MODEL_IDS = new Set([
  "minimaxai/minimax-m3.1-flash",
  "mistralai/mistral-large-4-1t-a52b",
  "moonshotai/kimi-k3.1-pro",
  "nvidia/nemotron-3-ultra-550b-a55b",
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
  "poolside/laguna-xs-2.1",
  "stepfun-ai/step-5-preview",
  "thinkingmachines/inkling-2-mini",
  "thinkingmachines/inkling-2-small",
  "z-ai/glm-5.3-flash",
]);

const baseUrl = (process.env.NVIDIA_NIM_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
const response = await fetch(`${baseUrl}/models`, {
  headers: { Accept: "application/json" },
});
const text = await response.text();

if (!response.ok) {
  throw new Error(`GET ${baseUrl}/models failed with HTTP ${response.status}: ${text}`);
}

const payload = JSON.parse(text);
const models = Array.isArray(payload?.data) ? payload.data : [];
const selectedModels = process.argv.includes("--all")
  ? models
  : models.filter((model) => CURATED_MODEL_IDS.has(model?.id));

console.log(JSON.stringify({ object: payload?.object, data: selectedModels }, null, 2));

const identityFields = new Set(["id", "object", "created", "owned_by"]);
const metadataFields = new Set(
  selectedModels.flatMap((model) =>
    Object.keys(model || {}).filter((key) => !identityFields.has(key)),
  ),
);

if (metadataFields.size === 0) {
  console.error(
    "NVIDIA /v1/models returned no context-window metadata; use the context probe scripts for runtime verification.",
  );
} else {
  console.error(`Additional model metadata fields: ${[...metadataFields].sort().join(", ")}`);
}
