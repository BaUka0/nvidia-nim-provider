# Developer Change Log

Technical notes for contributors. User-facing notes live in `CHANGELOG.md`. Issue references belong here.

## [1.16.0] - 2026-12-17

### Added

- **Qwen 4 35B A3B (`src/models/catalog.ts`, `src/models/adapters/qwen.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`, `tests/model-card-compliance.test.ts`, `tests/reasoning-default.test.ts`, `tests/summarizer.test.ts`, `tests/tools.test.ts`).** Added `qwen/qwen4-35b-a3b` (`Qwen 4 35B A3B`) to `MODEL_LIST` with new `QwenAdapter` (`qwen` `CatalogAdapterId` and family regex `/(^|[\/_-])qwen\d*([\/_-]|$)/i`): `contextWindow` 1,048,576, `maxOutputTokens` 131,072, tools, vision, `maxImagesPerRequest` 4, and base sampling defaults (`defaultTemperature` 1.0, `defaultTopP` 0.95, `maxTemperature` 1.0 matching the `build.nvidia.com` schema maximum). `sync:manifest` added it to `fallback.model`, `fallback.visionModel`, `fallback.priorityList`, and `context.summarizationModel` enums plus `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 41. Hosted probe on 2026-12-17: `build.nvidia.com/qwen/qwen4-35b-a3b` resolves directly with `contextLength` 1,048,576, `inputModalities: ["Text", "Image"]`, `temperature` 0..1 default 0.5 (live NIM accepts 0..2; 2.1 returns 400), `top_p` (0, 1] default 1 (0 returns 400), `presence_penalty`/`frequency_penalty` accepted, and `max_tokens` up to 1,048,576 (1,048,577 returns 400). SSE streaming emits `delta.reasoning_content` and `delta.content`; single and parallel native tool calls, tool follow-ups without `reasoning_content`, trailing assistant messages, and multiple system messages all return 200; and a 5th image (single-turn or across history) returns 422 `input rejected by content safety screening` (so `maxImagesPerRequest` is 4 despite `image.limit: 1` on the page). Top-level `reasoning_effort` exposes `none|low|high|xhigh`: `none` (and `off`, equivalent to `chat_template_kwargs.enable_thinking: false`) yields 0 reasoning tokens with no `<think>` leaks on plain, system+tool, and vision turns (`modelAlwaysReasons` is false), while `minimal`, `medium`, and `max` return SSE HTTP 400 `Invalid request` (`medium` resolves to `low`, `max` resolves to `xhigh`). `reasoning_budget` returns 400. Resolves #84.

### Removed

- **Mistral Large 4 end of life (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/*`).** NVIDIA retired `mistralai/mistral-large-4-1t-a52b` on 2026-12-15T09:00:00Z (`POST /chat/completions` returns HTTP 410 Gone) and removed it from `/v1/models` on 2026-12-16. Removed from `MODEL_LIST`; `sync:manifest` dropped it from settings enums and `CURATED_MODEL_IDS` (and bumped `MODELS_CACHE_VERSION` to 41 alongside the Qwen 4 35B A3B addition). Leftover `fallback.*` / `summarizationModel` settings referencing the retired ID resolve to defaults via `sanitizeKnownModelId`. `MistralAdapter` and the `mistral` `CatalogAdapterId` stay for a future Mistral successor (matching `DeepSeekAdapter`), with its capability matrix contract moved to an uncatalogued Mistral family-fallback test (`mistralai/mistral-large-5`). The 262,144 `max_tokens` compliance test and 8-image cap tests moved to `stepfun-ai/step-5-preview`; `summarizer`, `tools`, and `issue-report-check` tests moved to active curated models. Resolves #85.

## [1.15.0] - 2026-12-11

### Added

- **Inkling 2 Mini (`src/models/catalog.ts`, `src/models/adapters/inkling.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`, `tests/model-card-compliance.test.ts`, `tests/reasoning-default.test.ts`).** Added `thinkingmachines/inkling-2-mini` to `MODEL_LIST` on the existing `inkling` adapter (`InklingAdapter`): `contextWindow` 1,048,576, `maxOutputTokens` 131,072, tools, vision, `maxImagesPerRequest` 4, `defaultTopP` 1.0, and `maxTemperature` 2.0. `sync:manifest` added it to `fallback.model`, `fallback.visionModel`, `fallback.priorityList`, and `context.summarizationModel` enums plus `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 40. Hosted probe on 2026-12-11 (after NVIDIA enabled public access following initial 404 staging on 2026-12-09): `build.nvidia.com/thinkingmachines/inkling-2-mini` resolves directly with `contextLength` 1,048,576, `temperature` 0..2 (default 1; 2.1 returns 400), `top_p` (0, 1] (default 1; 0 returns 400), `presence_penalty`/`frequency_penalty` accepted, live `max_tokens` shares the 1,048,576 window with prompt tokens (`131072` and `262144` return 200; `1048576` returns 400), SSE streaming emits `delta.reasoning_content` and `delta.content`, single/parallel native tool calls plus tool follow-ups without `reasoning_content`, trailing assistant messages, and multiple system messages all return 200, and 5 images return 422 `input rejected by content safety screening` (matching the OpenAPI schema's 4-image combined limit). Top-level `reasoning_effort` scales reasoning tokens across `low|medium|high|xhigh|max`; `none` and `minimal` are accepted (and `chat_template_kwargs` thinking switches are ignored) but still emit `reasoning_content` even on plain user turns (1,625 reasoning tokens for `none` on a math prompt vs 1,281 for `low`), so `none` maps to `low` and `modelAlwaysReasons` stays true. Resolves #82.

### Deprecated

- **Mistral Large 4 retirement date (`src/models/catalog.ts`).** Set `deprecationDate: "2026-12-14"` on `mistralai/mistral-large-4-1t-a52b` to match `build.nvidia.com/mistralai/mistral-large-4-1t-a52b` (`DEPRECATION` endpoint attribute `12/14/2026`; `deprecationNotice` announces deprecation on 12/14/2026 and shutdown on 12/15/2026 at 09:00 UTC). Read straight from `MODEL_LIST` at picker time, so `getCatalogDigest()` and `MODELS_CACHE_VERSION` stay unchanged. Resolves #83.

## [1.14.0] - 2026-12-04

### Added

- **Inkling 2 Small (`src/models/catalog.ts`, `src/models/adapters/inkling.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`, `tests/model-card-compliance.test.ts`).** Added `thinkingmachines/inkling-2-small` to `MODEL_LIST` with new `InklingAdapter` (`inkling` `CatalogAdapterId` and family regex `/(^|[\/_-])inkling([\/_-]|$)/i`): `contextWindow` 1,048,576, `maxOutputTokens` 131,072 (matching the `build.nvidia.com` schema maximum), tools, vision, `maxImagesPerRequest` 4, `defaultTopP` 1.0, and `maxTemperature` 2.0. `sync:manifest` added it to `fallback.model`, `fallback.visionModel`, `fallback.priorityList`, and `context.summarizationModel` enums plus `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 38. Hosted probe on 2026-12-04: `build.nvidia.com/thinkingmachines/inkling-2-small` resolves directly with `contextLength` 1,048,576, `max_tokens` max 131,072 (live endpoint allows `prompt_tokens + max_tokens <= 1,048,576`), `temperature` 0..2 (default 1), `top_p` (0, 1] (default 1), `presence_penalty`/`frequency_penalty` accepted, single and parallel native tool calls plus tool follow-ups without `reasoning_content` and trailing assistant messages all succeed with 200, and a 5th image (in one turn or across history) returns 422 `input rejected by content safety screening` (so `maxImagesPerRequest` is 4 despite `image.limit: 5` on the page). Top-level `reasoning_effort` exposes the documented `low|medium|high|xhigh|max` modes; the endpoint also accepts `none` and `minimal` (and ignores `chat_template_kwargs` thinking switches), but still emits `reasoning_content` for `none` whenever a system prompt or tools are present, so `none` maps to `low` and `modelAlwaysReasons` stays true for summarization and vision budgets. Resolves #80.
- **Laguna XS 2.1 (`src/models/catalog.ts`, `src/models/adapters/laguna.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`, `tests/model-card-compliance.test.ts`, `tests/reasoning-default.test.ts`).** Re-added `poolside/laguna-xs-2.1` to `MODEL_LIST` with `LagunaAdapter` (`laguna` `CatalogAdapterId` and family regex `/(^|[\/_-])laguna([\/_-]|$)/i`): `contextWindow` 262,144, `maxOutputTokens` 65,536, tools, text-only (`supportsVision: false`), default `temperature` 1 (`maxTemperature` 1) and `top_p` 0.95. `sync:manifest` added it to `fallback.model`, `fallback.priorityList`, and `context.summarizationModel` enums plus `CURATED_MODEL_IDS`, kept it out of `fallback.visionModel`, and bumped `MODELS_CACHE_VERSION` to 39. Hosted probe on 2026-12-04: `build.nvidia.com/poolside/laguna-xs-2.1` resolves directly with `contextLength` 262,144 and `inputModalities: ["Text"]` (image payloads return HTTP 400); `chat_template_kwargs.enable_thinking` cleanly toggles reasoning (`false` yields 0 reasoning tokens with no tag leaks, `true` isolates reasoning into `reasoning_content` with no legacy `∆` control marker), whereas top-level `reasoning_effort: "none"` leaks `</think>` into `content`, higher `reasoning_effort` values do not scale thinking length, and `reasoning_budget` returns HTTP 400. Single/parallel tool calls, tool follow-ups without `reasoning_content`, trailing assistant messages, and multiple system messages all return 200; live `max_tokens` up to 65,536+ is accepted despite the playground slider's 16,384 cap.

### Changed

- **Shared `modelAlwaysReasons` helper (`src/models/adapters/index.ts`, `src/models/summarizer.ts`, `src/tools/vision.ts`).** Consolidated the duplicated `modelAlwaysReasons` logic into `src/models/adapters/index.ts` (matching `stepfunAdapter` directly instead of resolving `"stepfun-ai/step-5-preview"`). Also updated default-reasoning and summarization notes in `README.md`, `docs/models.md`, `docs/configuration.md`, `src/models/adapters/base.ts`, and `.github/ISSUE_TEMPLATE/bug_report.yml` (added `On` and `XHigh` reasoning options), and repaired a mangled `$` substitution in the `1.12.0` entry below.

### Fixed

- **Picker `XHigh` label capitalization (`src/models/discovery.ts`, `tests/reasoning-default.test.ts`).** Added `REASONING_MODE_LABELS` so `xhigh` displays as `XHigh` instead of `Xhigh` in `configurationSchema.properties.reasoningEffort.enumItemLabels`.
- **Positive `top_p` lower bound (`src/shared/config.ts`, `src/provider/request-builder.ts`, `package.json`, `docs/configuration.md`, `tests/config.test.ts`, `tests/model-card-compliance.test.ts`).** Clamped `top_p` to `0.01..1.0` (and raised the `nvidia-nim.generation.topP` schema `minimum` to `0.01`) so `top_p: 0` cannot trigger HTTP 400 on NIM endpoints with `exclusiveMinimum: true`.

## [1.13.1] - 2026-11-25

### Removed

- **Muse Glimmer end of life (`src/models/catalog.ts`, `src/models/adapters/muse-glimmer.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/*`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/*`).** NVIDIA retired `meta/muse-glimmer-30b` on 2026-11-23 (#79) and removed it from `/v1/models` on 2026-11-24 (#78). Removed from `MODEL_LIST` along with `MuseGlimmerAdapter` and the `muse-glimmer` `CatalogAdapterId`. `FALLBACK_VISION_MODEL_ID` moved to `nvidia/nemotron-3.5-super-vl-120b-a12b`. `sync:manifest` dropped the retired ID from settings enums and `CURATED_MODEL_IDS`, updated the `fallback.visionModel` default, and bumped `MODELS_CACHE_VERSION` to 37. Leftover `fallback.*` / `summarizationModel` settings referencing the removed ID resolve to the defaults via `sanitizeKnownModelId`. Resolves #78, resolves #79.

### Fixed

- **Underscore model page slugs in deprecation check (`scripts/check-deprecations.mjs`).** `candidateSlugs` now also tries dots-to-underscores (`id.replace(/\./g, "_")`) after exact and dashed forms, so `moonshotai/kimi-k3.1-pro` resolves to `https://build.nvidia.com/moonshotai/kimi-k3_1-pro` instead of being skipped as unreachable. Addresses #79.

## [1.13.0] - 2026-11-18

### Added

- **Kimi K3.1 Pro (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `README.md`, `docs/models.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-card-compliance.test.ts`).** `moonshotai/kimi-k3.1-pro` added to `MODEL_LIST` on the existing `kimi` adapter: `contextWindow` 1,048,576, `maxOutputTokens` 65,536, tools, vision, `maxImagesPerRequest` 10. `sync:manifest` added it to the `fallback.model`, `fallback.visionModel`, `fallback.priorityList` and `context.summarizationModel` enums and `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 36. The `/v1/models` ID uses a dot; the build.nvidia.com slug is `kimi-k3_1-pro`. Hosted probe on 2026-11-18: `top_p` is fixed at 0.95 (any other value is a 400, so `KimiAdapter.topPSupported = false` still applies), `presence_penalty` / `frequency_penalty` are fixed at 0 (the extension sends neither), `temperature` is capped at 1, `max_tokens` up to 1,048,576 is accepted, `reasoning_effort` accepts `none|low|medium|high|max` and rejects `xhigh` with 400, a tool turn without `reasoning_content` is accepted, and an 11th image anywhere in the history returns 422 `input rejected by content safety screening`. `reasoning_effort: "none"` turns reasoning off (0 reasoning tokens, shorter template prompt), so `KimiAdapter` modes are `none|low|high|max`: `none` is sent as is (also by `withReasoningOff` for the summarizer and vision calls, so `modelAlwaysReasons` is false for Kimi), `xhigh` resolves to `max`, and the default stays the `reasoning.mode` setting (`high`). `medium` is accepted by the endpoint but undocumented and stays out. Tests that pinned `none` → `low` on a Kimi id moved to GLM 5.3 Flash. Resolves #72.

### Removed

- **DeepSeek V4.1 Flash end of life (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `src/models/adapters/base.ts`, `README.md`, docs, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/*`).** NVIDIA listed a retirement date of 2026-11-16 for `deepseek-ai/deepseek-v4.1-flash` that the catalog never carried (#70); the `track-models` scan of 2026-11-17 found it gone from `/v1/models` (snapshot commit `6154433`, #69). Removed from `MODEL_LIST`; `sync:manifest` dropped it from the settings enums and `CURATED_MODEL_IDS` and bumped `MODELS_CACHE_VERSION` to 35. A leftover `fallback.*` / `summarizationModel` value fails the catalog check in `sanitizeKnownModelId` and resolves to the default. `DeepSeekAdapter` and the `deepseek` `CatalogAdapterId` stay for a DeepSeek successor, as `KimiAdapter` did after Kimi left the catalog; the capability matrix row moved to a family-fallback test on uncatalogued `deepseek-ai/deepseek-v4-flash` that pins the adapter contract and the `chat_template_kwargs` `thinking` / `reasoning_effort` fields. The 262,144 `max_tokens` compliance test now uses Mistral Large 4; `model-refresh` and `turn-report` tests no longer name the retired ID. Resolves #69, resolves #70.

### Fixed

- **Tool-result images keep failover on vision models (`src/provider/request-builder.ts`, `src/provider/chat-provider.ts`, `tests/provider/request-builder.test.ts`, `tests/provider/chat-provider.stream.test.ts`).** `requiresVision` for `getFallbackModel` (both the per-hop pick and the retired-model restart) came from `hasImageInput`, which checks top-level parts only, so an image inside a `LanguageModelToolResultPart` (`view_image`) let a text-only fallback win and the converter dropped the image. `NimRequestBuilder.failoverRequiresVision(messages, selectedModelReadsImages)` adds `hasToolResultImage` when the originally selected model has `capabilities.imageInput`; a text-only selection never sent those images, so it keeps the text fallback instead of moving to a smaller-window vision model. The hard text-only check in `turn-executor.ts` still uses `hasImageInput` alone, since tool-result images are dropped, not rejected, on text-only models. Found in the PR #64 regression audit (E3).
- **Status bar token counts drop a trailing `.0` (`src/shared/status-bar.ts`, `tests/status-bar.test.ts`).** `formatTokenCount` (now exported) trims `.0` (`128k`, `1M`) and switches to `M` from 999,950, where `toFixed(1)` would print `1000.0k`.
- **Status bar context limit follows the picker context size (`src/provider/request-builder.ts`, `src/provider/turn-executor.ts`, `tests/turn-executor.test.ts`, `tests/context-size.test.ts`).** `emitUsageAndStatus` filled `TokenBreakdown.contextWindow` from `runtimeInfo.contextWindow`, the full catalog window, so a 128K `modelConfiguration.contextSize` on Kimi K3.1 Pro showed `18.3k/1.0M`. `PreparedRequest` now returns `contextSizeLimit` (from `resolveContextSizeLimit`), and the breakdown uses `min(contextSizeLimit, effectiveContextWindow)`, or `effectiveContextWindow` when no size is picked, so a window learned from an overflow also caps the shown limit.
- **Removed per-request 85% preflight compaction (`src/provider/request-builder.ts`, `tests/provider/request-builder.test.ts`).** `NimRequestBuilder.prepareRequest` compacted whenever the prepared payload passed `PREFLIGHT_COMPACT_THRESHOLD` (0.85 of `effectiveMaxInputTokens`). VS Code sends the full history on every request and keeps none of our compaction, so past that point every request re-ran `compactAndFit`: a session export on Step 5 Preview with a 256K picker size showed 27 consecutive summarizer calls (1.3–44 s each, ~284 s total), prompt cache hits dropping from 96% to 54% because each new summary changed the prefix, and Copilot's own background compaction request also arriving pre-compacted. Copilot compacts the chat itself near the advertised `maxInputTokens` and persists the summary, so the constant is gone and compaction runs only when the payload exceeds `effectiveMaxInputTokens` (always with truncation allowed). Overflow retry in `overflow-compactor.ts` is unchanged.
- **Unknown model id warnings logged once (`src/shared/config.ts`, `tests/config.test.ts`).** `warnUnknownConfig` dedupes by message; `ConfigManager` re-reads settings on every request, so a retired `context.summarizationModel` (`nvidia/nemotron-3-super-120b-a12b`) produced 148 identical warnings in one session.

## [1.12.0] - 2026-11-16

### Added

- **Live status bar activity with reasoning phrases, TTFT, and tok/s (`src/shared/live-status.ts`, `src/shared/status-bar.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`, `tests/live-status.test.ts`, `tests/status-bar.test.ts`, `tests/stream-tool-calls.test.ts`, `tests/turn-executor.test.ts`).** New `StreamActivityTracker` (`StreamActivitySink`: `attemptStarted`, `reasoning`, `answer`, `toolCall`) tracks phase (`waiting`/`thinking`/`writing`/`tool`), time to first delta per attempt, an approximate live output rate (`approximateOutputTokens`, ~4 Latin / 1.5 CJK chars per token, 300 ms minimum window), and a 4000-char reasoning tail split by `splitReasoningPhrases`; `currentPhrase()` returns the last finished phrase (or the in-progress one before any finishes), skipping a fragment cut off by tail trimming. The live tooltip shows phase, start time, TTFT, and attempt number, and is reassigned only when one of those changes (`renderLiveTooltip`, keyed separately from the item text), because VS Code re-creates an open hover with a fade-in on every tooltip change; elapsed time and speed tick only in the item text. `ModelTurnExecutor.executeTurn` opens one `StatusBarManager.beginActivity(shortModelName)` per turn, calls `attemptStarted()` before each `runStreamAttempt`, passes it as `StreamAttemptInput.activity` (fed from `ReasoningStreamRouter` `onThinking`/`onText` callbacks and streamed tool-call name/argument deltas), and on success passes `activity.finish(usage.completion_tokens)` as the new `GenerationStats` argument of `showTokenBreakdown`, which appends TTFT and tok/s (prefixed with `~` when estimated) to the item text and a Performance table to the tooltip; `finally` calls `activity.end()`. `StatusBarManager` renders the newest running activity every 250 ms (skipping unchanged frames) as a fixed-width label: `fitToWidth` truncates and pads it to `LIVE_LABEL_WIDTH_EM` (21 em) using per-glyph advance-width estimates (`textWidthEm`) and U+2007/U+2009 padding, waiting time ticks in whole seconds (`formatElapsedSeconds`), and the thinking phase shows the phrase without the model name; `cleanLine` strips emphasis markers only at word edges so identifiers like `NON_CHAT_MODEL_ID_PATTERNS` keep their underscores. It defers `showOk`/`showRefreshing`/`showError`/`showTokenBreakdown` through `setIdle` until no activity runs. Untrusted text is kept from rendering codicons via `escapeStatusText` (`$(` gets a zero-width space), and `escapeMarkdown` now also escapes `$`. Motivation: the Copilot harness BYOK proxy buffers the whole response, so the status bar is the only live signal there.

### Changed

- **`maxOutputTokens` upper bound raised to 262,144 (`package.json`, `src/shared/config.ts`, `tests/config.test.ts`).** `nvidia-nim.generation.maxOutputTokens` schema `maximum` and `ConfigManager.getGenerationConfig()` clamp raised from `131072` to `262144` (`minimum: 128` unchanged) to match 262K-output catalog models (`deepseek-ai/deepseek-v4.1-flash`, `mistralai/mistral-large-4-1t-a52b`, `stepfun-ai/step-5-preview`).
- **Higher summarization and vision output budgets on always-reasoning models (`src/models/summarizer.ts`, `src/tools/vision.ts`, `tests/summarizer.test.ts`, `tests/tools.test.ts`).** `modelAlwaysReasons(modelId)` checks `isReasoningIsolationExpected` on `getModelAdapter(modelId)` for `"none"` and its resolved fallback mode (plus `StepfunAdapter`) and raises `max_tokens` from `4096` to `16384` in `summarizeOldMessages` and from `2000` to `8192` in `NimVisionClient.analyzeImage` so mandatory thinking tokens on Mistral Large 4, Step 5 Preview, MiniMax M3.1 Flash, and Kimi K3 do not starve summary or vision output.
- **Exact `reasoning_effort` capture in turn reports (`src/shared/turn-report.ts`, `tests/turn-report.test.ts`).** `TEMPLATE_KWARG_KEYS` now includes `"reasoning_effort"`, and `inferReasoningModeFromRequest` inspects `chat_template_kwargs.reasoning_effort` (alongside existing top-level `body.reasoning_effort`) before `kwargs.thinking === true`, recording exact effort levels for MiniMax M3.1 Flash and DeepSeek V4.1 Flash instead of omitting the mode or collapsing it to `"on"`.
- **Full test and mock TypeScript typechecking and ESLint alignment (`tsconfig.typecheck.json`, `package.json`, `eslint.config.mjs`, `__mocks__/vscode.ts`, `.github/workflows/ci.yml`).** Added `tsconfig.typecheck.json` (`rootDir: "."`, `noEmit: true`, covering `src/**/*.ts`, `tests/**/*.ts`, and `__mocks__/**/*.ts`) wired to `npm run typecheck` and `.github/workflows/ci.yml` while keeping `tsconfig.json` (`src/` -> `out/`) untouched. Updated `__mocks__/vscode.ts` `version` to `"1.125.0"`, added reusable `LanguageModelThinkingPart`, `LanguageModelChatToolMode`, `LanguageModelError`, and `Uri` stubs, removed `"__mocks__/"` from ESLint ignores, and included `__mocks__/` in `lint`, `lint:fix`, `format`, and `format:check`.

### Fixed

- **End-to-end `fetchBudget` enforcement, usage preservation, and non-sticky `lastRetryReason` (`src/api/client.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`, `src/provider/attempt-retry.ts`, `tests/api.test.ts`, `tests/turn-executor.test.ts`, `tests/attempt-retry.test.ts`).** `fetchWithRetry` and `StreamChatCompletionOptions` (`src/api/client.ts`) and `StreamAttemptInput` (`src/provider/stream-pump.ts`) accept `onRetryAttempt?: () => boolean`; `ModelTurnExecutor` passes `() => fetchBudget.consume(1) > 0` so inner HTTP status and network retries charge the shared `FetchAttemptBudget` 1-for-1 and abort immediately when exhausted. `ModelTurnExecutor` now increments `totalAttempts` and clears `finalUsage` only after `fetchBudget` allocation and post-output `retryNudge` budget checks succeed (preserving status-bar token usage on budget-stopped turns), clears `state.lastRetryReason` whenever a retry is not `"invalid_tool_call"`, on loop break, and on clean completion, and gates `willRetryOnLoop` and `willRetryAfterInvalidToolCall` in `evaluateAttemptRetry` on `!facts.fetchBudgetExhausted`. Replaced `"--"` with fullwidth `"："` in `HANGING_PUNCTUATION_SUFFIXES` (`src/provider/attempt-retry.ts`) so Markdown `---` rules no longer trigger false hanging-colon continuations.
- **Stream flush ordering, repeat-prefix preservation, `lastVisibleText` accuracy, and thinking-side invalid tool call recovery (`src/provider/repetition-guard.ts`, `src/provider/stream-pump.ts`, `src/provider/attempt-retry.ts`, `src/provider/turn-executor.ts`, `tests/repetition-guard.test.ts`, `tests/provider/chat-provider.stream.test.ts`, `tests/attempt-retry.test.ts`, `tests/turn-executor.test.ts`).** `RepetitionGuard.consume(text, { flush })` returns `{ crossedThreshold, safeText }` (with `add()` delegating to `consume()`), computing `safeText` up to the earliest repeated line, phrase, runaway character run, or paragraph so useful answer text generated before the loop is preserved across live chunks, `heldAnswer`, and unterminated final lines under `flush: true`. `runStreamAttempt` flushes `router`, folds or releases `heldAnswer` (deferring final flush to `flushPendingText(true)`), and drains `pendingThinkingEmbeddedContent` (via `emitThinking`) and `pendingTextEmbeddedContent` (`flushPendingText`) before running `reasoningGuard.flush()` and `repetitionGuard.flush()`; `reportPart` calls `repetitionGuard.consume(part.value, { flush: flushGuard })`, appending and emitting only `safeText` so `lastVisibleText` and `progress` reflect only delivered text; `StreamAttemptResult.reasoningRepetitionTripped` distinguishes clean-reasoning visible-answer loops (`reasoningGuard.tripped && !repetitionGuard.tripped`) for `ModelTurnExecutor` while `evaluateAttemptRetry` keeps `repetition_loop` retries active when `result.repetitionTripped` leaves `lastVisibleText` empty; and `processFilteredText` plus end-of-stream `pendingThinkingEmbeddedContent` flush record `invalidToolCall` segments via `sawToolCall = true` and `getToolAggregator().recordInvalidToolCall(segment.name)` inside thinking streams as well as visible content so malformed tool calls inside reasoning trigger retry recovery instead of silent empty turns.
- **Loop-breaker thinking-part filtering, single-pass detection, and collision-free cache keys (`src/provider/loop-breaker.ts`, `tests/loop-breaker.test.ts`).** `extractHangingPreamble` and `messageText` skip `LanguageModelThinkingPart` items via `getThinkingPartValue`, `injectHistoryLoopBreaker` computes `detectHistoryLoop` and `detectToolCallHistoryLoop` once per invocation and passes precomputed results to `buildHistoryLoopBreakerContent`, and `recentInjectedLoops` keys include `modelId`, `startIndex`, `buildTaskFingerprint(messages)`, `preamble`, and `tool` so separate chats and failover hops do not suppress loop-breaker nudges.
- **Retired-model failover restarts and per-key `ContextLimitStore` isolation (`src/provider/chat-provider.ts`, `src/provider/context-limit-store.ts`, `tests/provider/chat-provider.fallback.test.ts`, `tests/provider/context-limit-store.test.ts`).** When `retiredModelIds` (HTTP 410 end-of-life) contains `originalModel.id`, `restartFailoverChain` in `NimChatModelProvider` skips resetting to `originalModel` and instead selects the first non-retired cached candidate (`getNormalizedModels` / `getAvailableModels` with `refreshStaleCache: false`) via `withoutRetiredModels` and `getFallbackModel`, restarting from that candidate with `triedModelIds = [originalModel.id]` and `chainState.depth = nextTriedModelIds.length` (`1` when `originalModel` was retired and skipped, `0` otherwise) after `waitForBackoff` (or returning `restarted: false` immediately without backoff sleep when all candidates are retired), preserving all configured `maxChainRestarts` passes across single- and multi-fallback chains and throwing the structured `"All NVIDIA NIM failover candidates failed..."` exhaustion error when `priorityList` candidates fail through the final restart. `ContextLimitStore` keys its `BoundedMap` by `${keyFingerprint}\u0000${modelId}` so learned context ceilings for one API key never overwrite or invalidate another key's entry.
- **Auxiliary required string synthesis and post-repair invalid-tool forwarding (`src/shared/tool-fields.ts`, `src/tools/argument-repair.ts`, `src/provider/tool-call-aggregator.ts`, `tests/tools-parser.test.ts`, `tests/stream-tool-calls.test.ts`).** Exported case-insensitive `isAuxiliaryRequiredField` from `src/shared/tool-fields.ts`. When the caller supplies at least one non-auxiliary argument and all non-auxiliary required fields are satisfied, `repairToolArguments` (`fillMissingAuxiliaryStrings` and case-insensitive `fillMissingAuxiliaryBooleans`) synthesizes missing or blank required `summary`, `description`, `explanation`, and `goal` strings from existing context fields or `Run <toolName>` (never on `{}` or auxiliary-only payloads) and defaults required `isRegexp` case-insensitively. `ToolCallStreamAggregator.canForwardInvalidToolCall` checks non-auxiliary required fields on `repairedArgs` while rejecting `{}` payloads.
- **Embedded tool parameter backslash preservation, fenced JSON recovery/false-positive guards, and XML prototype-pollution guards (`src/tools/embedded-parser.ts`, `src/tools/json-tool-scanner.ts`, `src/tools/xml-tool-scanner.ts`, `tests/tools-parser.test.ts`, `tests/stream-tool-calls.test.ts`, `tests/xml-tool-scanner.test.ts`).** Fixed `parseEmbeddedToolParameterValue` leading-character regex (`/^[[{"]/` without matching literal `\`) so Windows paths like `\foo\bar.ts` bypass JSON repair; replaced naive backtick counting in `parseTextEmbeddedToolCalls` and `TextParseContext` with line- and inline-span-aware `isPositionInsideCodeFence`, adding `stripMarkdownContainerPrefix` / `isMarkdownContainerPrefixOnly`, `OpenCodeFence.blockquoteDepth`, `consumeBlockquoteContinuation`, `TextParseContext` container-depth preservation, and backtick (` ``` `) plus tilde (`~~~`) fence tracking (including `partialTokens`, `isOffsetInsideInlineBacktickSpan`, and `TextParseContext.append` truncation) scoping closing fences to the opening blockquote depth so code blocks inside Markdown lists, task lists, blockquotes, and nested containers remain text and list or deeper quote markers inside fenced code never close the fence early; tightened `findJsonConstructStart`, `findBestMatchingTool`, `scanJsonToolConstruct`, and `extractSingleToolCall` (`isFenced`, `hasTrailingText` computed from the text after the closing fence) to keep container-prefixed JSON blocks out of top-level fenced tool calls, support zero-required-arg schemas (`schemaRequired.length === 0`, e.g. `get_errors` with `filePaths`) when `declaredProps.size > 0` and a non-empty, non-metadata key (`hasNonEmptyArgValue`, `isNonOperationalMetadataKey`, `NON_OPERATIONAL_METADATA_KEYS` with `AUXILIARY_BOOLEAN_FIELDS`) matches `ZERO_REQUIRED_TARGET_KEYS`, emit multi-key unnamed fenced payloads (`operationalPayloadKeys.length >= 2`, e.g. `read_file` with `filePath`/`startLine`/`endLine`) immediately while deferring standalone single-key unnamed fenced payloads (`operationalPayloadKeys.length === 1`, `deferred: true`) until `atStreamEnd` and skipping them only when `hasTrailingText` is true, so a call after a lead-in sentence (`Running the tests now.` + fenced `{"command": "npm test"}`) is recovered while an example followed by explanation stays text, and reject unrecognized keys, missing caller required keys, and explicit non-tool metadata while preserving explicit tool wrappers; and guarded `mergeQwenJson`, `scanParameterValue`, and `scanToolRegion` in `src/tools/xml-tool-scanner.ts` with `FORBIDDEN_TOOL_IDENTIFIERS`.
- **Inspection-only cross-tool repeat tracking, camelCase tool taxonomy, and `isReadTool` precision (`src/tools/tool-call-repeats.ts`, `src/tools/tool-kinds.ts`, `tests/tools-parser.test.ts`, `tests/tool-kinds.test.ts`).** `tokenizeToolName` now splits camelCase boundaries before lowercasing (`isReadTool`, `isTerminalTool`, `isEditTool`, `isDirTool` tokenize raw `toolName`), `EDIT_TOOL_EXACT` adds `"edit"`, `"multi_edit"`, `"multiedit"`, `"str_replace_editor"`, `"str_replace_based_edit_tool"`, and `"notebook_edit"`, `isTerminalTool` excludes `INSPECTION_TOOL_EXACT` and `TERMINAL_READ_VERBS` (after optional `TERMINAL_NAMESPACE_PREFIXES`) before checking `TERMINAL_TOOL_TOKENS`, `isDirTool` excludes `MUTATING_TOOL_EXACT` and `MUTATING_ACTION_TOKENS`, and new `isMutatingTool` (`MUTATING_TOOL_EXACT`, `MUTATING_ACTION_TOKENS`) and `isInspectionTool` (`INSPECTION_TOOL_EXACT`, `SEARCH_ACTION_TOKENS`, `INSPECTION_LEADING_VERBS` after optional `NAMESPACE_PREFIXES`, returning `false` for unknown tools) classify VS Code, Copilot, and MCP tools accurately. `IdenticalToolCallTracker` (`src/tools/tool-call-repeats.ts`) replaces its local `isMutatingTool` check with `lastToolName` and `staysInCurrentGroup` so counts accumulate across different tools only while staying inside `isInspectionTool(name)` (and across consecutive identical calls to the same non-inspection tool), clearing `counts` whenever transitioning out of inspection or across distinct mutating/unknown tools. `isReadTool` excludes web, URL, browser, image, screenshot, issue, PR, and commit tokens (`NON_FILE_READ_TOKENS`) when no `FILE_HINT_TOKENS` are present while preserving `read_file`, `view_file`, `mcp_read_file`, and `read_resource`.
- **Context truncation tool-pair preservation, leading-whitespace reasoning routing, HTTP 413/415/422 classification, tool-result image debug logging, and `Object.hasOwn` catalog lookup (`src/messages/converter.ts`, `src/messages/parts.ts`, `src/messages/reasoning-router.ts`, `src/api/errors.ts`, `src/models/catalog.ts`, `tests/utils.test.ts`, `tests/reasoning-default.test.ts`, `tests/model-catalog.test.ts`).** When `truncateMessagesForContext` falls back to keeping only the final non-system message and that message has `role: "tool"`, it pairs it with the owning `assistant` message (`tool_calls` filtered to `last.tool_call_id`) or falls back to the last non-`tool` message instead of emitting an orphan `tool` message. `ReasoningStreamRouter.handleContent` sets `contentStartedBeforeReasoning` only when `!this.seenReasoningContent && text.trim().length > 0` so leading whitespace before `reasoning_content` does not trap visible answers in thinking. `classifyApiError` refines HTTP `400`, `413`, and `422` responses matching `isContextOverflowError` to `context_overflow`, and `buildClassifiedMessage` distinguishes HTTP `413`, `415`, and `422` for `invalid_request`. `getToolResultImages` logs skipped oversized/invalid tool-result images via `debugLog("vision", ...)`, and `normalizeNvidiaModels` uses `Object.hasOwn(MODEL_LIST, model.id)`.
- **Status bar error tooltip secret redaction (`src/shared/status-bar.ts`, `tests/status-bar.test.ts`).** `StatusBarManager.showError` passes error messages through `redactSecrets` before assigning `item.tooltip` so `nvapi-*` keys, `Bearer` tokens, and auth headers never render in the VS Code status bar hover.

## [1.11.0] - 2026-11-09

### Added

- **Agents window support (`package.json`, `README.md`).** The manifest declares `capabilities.agentsWindow.supported: true`. In VS Code 1.145 `canExecuteOnSessionsWindow` checks, in order, the user's `extensions.supportAgentsWindow` override, `product.json#sessionsWindowAllowedExtensions`, and this capability. Without one of them an extension with `main` code stays disabled in the Agents window. The October attempt on 1.141 also needed the `agentsWindowActivation` proposal and `extensions.experimental.enableAgentsWindowCapability`; neither exists in 1.145. Verified on 2026-11-09 with the Marketplace 1.10.1 build and the user override: the extension activated in the Agents window through `onLanguageModelChatProvider:nvidia-nim`, listed models in the Copilot session picker, and answered through Nemotron 3.5 Super VL, with the turn report showing `harness: copilot`. `chat.agentHost.byokModels.enabled` defaults to true in 1.145. A dev host bypasses Agents window enablement, so the capability alone still needs a check on an installed build. README section 5 now describes the Agents window instead of calling it unsupported.

### Changed

- **Settings in the last turn report (`src/shared/turn-report.ts`, `tests/turn-report.test.ts`).** `formatTurnReportsPayload` now writes the same `settings` block as `formatSessionLogsPayload`, through the shared `collectReportSettings`. The report in #59 showed a 70-minute `network_error: terminated` with 0 chunks, and without `streamIdleTimeout` it could not tell a raised timeout from a sleeping machine. The payload still has no `events` array, which is how `.github/scripts/issue-report-check.js` tells a turn report from a session log. Addresses #59.

## [1.10.1] - 2026-11-04

### Fixed

- **Mistral Large 4 trailing assistant prefill (`src/models/adapters/mistral.ts`, `src/models/adapters/base.ts`, `src/provider/request-builder.ts`, `src/types.ts`, `tests/model-profile.test.ts`, `tests/model-card-compliance.test.ts`).** Hosted NIM returns a bare 400 `Invalid request` for `mistralai/mistral-large-4-1t-a52b` whenever the last message is `assistant` (with or without `tool_calls`); Mistral's own `prefix: true` is rejected too. Tool call id formats (`call_*`, `tool_<uuid>`, `toolu_*`), user after tool, `content: null` with `tool_calls`, multiple system messages and image parts all return 200, so the host's assistant-tail request (`requestTail: "assistant"`) is the only bare-400 shape found. New optional `ModelAdapter.applyRequestWorkaround(request)`, called by `prepareRequest` after `applyReasoningMode`; `MistralAdapter` sets vLLM's `continue_final_message: true` and `add_generation_prompt: false` when the tail is an assistant message without `tool_calls` (a dangling tool-call tail returns 200 with the flag but garbage output, so it is left alone). Retry nudges appended later leave a user tail; NIM still returns 200 with the flag set. Verified on hosted NIM on 2026-10-30. Addresses #58.
- **Parallel tool-result images split the tool run (`src/messages/converter.ts`, `tests/utils.test.ts`).** Copilot's Local harness sends each parallel tool result as its own user message, and `convertMessages` emitted the "Images returned by the tool calls above." user message after each one, producing `assistant(tool_calls) → tool → user → tool → user`. Mistral Large 4's chat template rejects a `tool` message after a `user` message with the bare 400 `{"message":"Invalid request","type":"Bad Request"}` (a `system` message after the first and an `assistant` with empty `content` and no `tool_calls` return the same body). User content that arrives with tool results (tool-result images, the message's own text and images) is now deferred and flushed as one user message before the next non-tool message or at the end, so tool messages stay contiguous. Reproduced from a captured Local session (two `view_image` calls on pasted screenshots) and verified on hosted NIM on 2026-11-03: the logged request returns 400, the regrouped one 200. Resolves #61.
- **Per-model image cap (`src/models/catalog.ts`, `src/messages/converter.ts`, `src/provider/request-builder.ts`, `src/provider/overflow-compactor.ts`, `tests/utils.test.ts`, `tests/provider/request-builder.test.ts`).** New optional `NvidiaModelCatalogEntry.maxImagesPerRequest`, read from `MODEL_LIST` per request and left out of `getCatalogDigest()` (no cache bump). `convertMessagesWithProfile` now takes `modelId` and runs `capMessageImages`, which keeps the newest images and replaces older `image_url` parts with a text note. Hosted NIM counts images across the whole history: Mistral Large 4 and MiniMax M3.1 Flash return SSE `"At most 8 image(s) may be provided in one prompt"` on the 9th; Nemotron 3.5 Super VL returns 422 `input rejected by content safety screening` from 14 images regardless of size or content. Muse Glimmer (also `FALLBACK_VISION_MODEL_ID`) and Step 5 Preview return SSE 500 within a second for 9 images in three of three rounds while 8 and 4 pass (Step 5's 8- and 4-image requests took 80–90 s or timed out under load, the 9-image rejection stayed instant), so both get 8. Caps set to 8 for Mistral Large 4, MiniMax M3.1 Flash, Muse Glimmer and Step 5 Preview and 13 for Nemotron 3.5 Super VL, verified on hosted NIM on 2026-11-03. DeepSeek V4.1 Flash accepted 9 images in three of three rounds and stays uncapped; GLM 5.3 Flash only timed out or failed after ~2 minutes under load, so it stays uncapped until a clean probe. Nemotron 3.5 Super VL also returns 422 `media could not be screened` for some tall or large images (4000x3000, 1024x4096, 800x12000) but not others (4000x2999, 1000x3500, 4096x1024); not handled.
- **Image formats NIM cannot decode (`src/messages/parts.ts`, `src/messages/converter.ts`, `src/tools/vision.ts`, `tests/utils.test.ts`, `tests/mcp-compat.test.ts`, test fixtures in `tests/provider/*.test.ts`).** Hosted NIM sniffs image bytes and ignores the declared MIME type: GIF (static and animated) is rejected on all seven catalog vision models (SSE 415 `Unsupported media type`, or 500 on Muse Glimmer and GLM 5.3 Flash), as are BMP, TIFF, SVG, AVIF and HEIC, while PNG bytes labeled `image/gif` pass. One such image in history fails every later request of the chat. New `sniffNimImageMimeType` reads PNG, JPEG and WebP magic bytes; `toImageUrlPart` sends the sniffed type in the data URL and replaces anything else with a text note. `NimVisionClient.analyzeImage` rejects other formats before the API call. VS Code's `_chat.resizeImage` always re-encodes GIFs to PNG (keeping the `image/gif` label), so `view_image` and pasted GIFs normally arrive as PNG bytes; raw GIF bytes come from a failed resize or other tools. Fixtures that used non-image bytes as `image/png` now carry PNG magic. Verified on hosted NIM on 2026-11-04.

## [1.10.0] - 2026-10-30

### Added

- **Mistral Large 4 (`src/models/catalog.ts`, `src/models/adapters/mistral.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`).** `mistralai/mistral-large-4-1t-a52b` added to `MODEL_LIST` with `contextWindow: 1048576`, `maxOutputTokens: 262144`, tools and vision, and the new `mistral` `CatalogAdapterId`. The build.nvidia.com spec panel says "Context Length 262K", but that is the output cap: the playground's Max Tokens default is 262,144, the model card gives a combined 1M input/output window, `max_tokens` above 1,048,576 returns 400, and `scripts/probe-context-1048k.mjs` got 200 with `prompt_tokens: 1048575` on 2026-10-29 (a 280K prompt also returned 200). The NIM schema enumerates `reasoning_effort` `none` through `max`, but only `low`, `medium` and `high` are accepted; `none`, `minimal`, `xhigh` and `max` return a bare 400 `Invalid request`. `chat_template_kwargs` `thinking: false` / `enable_thinking: false` are ignored and the model keeps reasoning. Reasoning arrives in `delta.reasoning_content` with `reasoning_tokens` populated and no think tags in `content`; streamed native parallel `tool_calls` and base64 PNG `image_url` data URIs verified. `MistralAdapter` extends `ReasoningEffortAdapter` with `["low", "medium", "high"]`, so `withReasoningOff` (`"none"`) sends `low` and `xhigh` / `max` resolve to `high`; vendor sampling (temperature 1.0, top_p 0.95) matches the base defaults. `sync:manifest` added the id to the settings enums (including `fallback.visionModel`) and `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 34. Docs list its Artificial Analysis Intelligence Index v5.0 score as 26, between Step 5 Preview and Nemotron 3.5 Super VL. Addresses #57.

## [1.9.3] - 2026-10-29

### Removed

- **GLM 5.3 end of life (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/*`).** `z-ai/glm-5.3` passed its `deprecationDate` of 2026-10-27; the `track-models` scan of 2026-10-28 found it gone from `/v1/models` (snapshot commit `0a6bc9c`), confirmed on 2026-10-29: it is absent from `/v1/models`, and `POST /chat/completions` returns 410 Gone ("reached its end of life on 2026-10-28T08:00:00Z"). Removed from `MODEL_LIST`; `sync:manifest` dropped it from the settings enums and `CURATED_MODEL_IDS` and bumped `MODELS_CACHE_VERSION` to 33. A leftover `fallback.*` / `summarizationModel` value fails the catalog check in `sanitizeKnownModelId` and resolves to the default. `GlmAdapter` and the `glm` `CatalogAdapterId` stay for `z-ai/glm-5.3-flash`. The GLM 5.3 row left the capability matrix. Tests that used the catalog entry now use GLM 5.3 Flash, or Nemotron 3 Ultra where the file already uses Flash as a second model or needs a text-only one; expected `maxOutputTokens` / `supportsVision` follow the Flash entry. No curated model carries a `deprecationDate` now, so `tests/deprecation.test.ts` sets one on Flash through `withDeprecationDate`. Addresses #54.

## [1.9.2] - 2026-10-27

### Fixed

- **Unclosed `<parameter name="...">` recovery when NIM's server-side parser strips closing tags (`src/tools/xml-tool-scanner.ts`, `src/messages/converter.ts`, `tests/xml-tool-scanner.test.ts`, `tests/utils.test.ts`, `tests/provider/chat-provider.tools.test.ts`).** When `stepfun-ai/step-5-preview` emits `<parameter name="mode">` (or `<parameter=key">`), NIM's server-side XML tool parser consumes `<tool_call>`, `<function=...>`, and every closing `</parameter>`, `</function>`, and `</tool_call>` tag while dumping the unclosed `<parameter ...>value` segments into `delta.content` separated only by `\n\n`. `findParameterClose` now supports `allowImplicitClose` (`atStreamEnd` in `scanParameterValue` and `extractStandaloneXmlParameters`), terminating unclosed standalone parameter values at the next XML tool boundary tag or end of stream when no `</parameter>` is present, and `stripFallbackNotices` removes leaked standalone `<parameter>` / `<tool_parameter>` lines outside code fences and string literals from assistant history. Addresses #53.

## [1.9.1] - 2026-10-24

### Fixed

- **Step 5 Preview abrupt turn terminations in multi-turn tool loops (`src/messages/converter.ts`, `src/tools/xml-tool-scanner.ts`, `src/tools/embedded-parser.ts`, `src/provider/tool-call-aggregator.ts`, `src/provider/stream-pump.ts`, `src/provider/attempt-retry.ts`, `tests/utils.test.ts`, `tests/xml-tool-scanner.test.ts`, `tests/tools-parser.test.ts`, `tests/attempt-retry.test.ts`, `tests/provider/chat-provider.tools.test.ts`).** Four failure modes caused `stepfun-ai/step-5-preview` agent turns to end prematurely with `finishReason: "stop"`:
  1. `convertMessages` previously emitted `{ role: "assistant", content: "(empty message)" }` whenever an assistant message had no visible text or tool calls (including when VS Code split an assistant turn's `LanguageModelThinkingPart` and `LanguageModelToolCallPart` into consecutive `Assistant` messages, or after `stripFallbackNotices` removed a notice). Probed live against hosted `stepfun-ai/step-5-preview`, a single `{ role: "assistant", content: "(empty message)" }` in history caused the model to reply with `"\n\n(empty message)"` in 3 chunks (`finish_reason: "stop"`, 0 reasoning tokens), ending the Copilot agent loop. `stripFallbackNotices` now also strips standalone `(empty message)` and `[Request interrupted by user]` lines from assistant history, `convertMessages` omits empty assistant messages while carrying any `thinkingParts` onto the next consecutive assistant message, and `stripKnownControlText` / `parseTextEmbeddedToolCalls` hold and strip echoed `(empty message)` and `[Request interrupted by user]` placeholders outside code fences and string literals.
  2. `stepfun-ai/step-5-preview` occasionally emits hybrid XML tool tags with a stray quote after the identifier (`<parameter=startLine">10</parameter>`, `<parameter=endLine">20</parameter>`). When NIM's server-side tool parser chokes on the stray quote after consuming `<tool_call><function=read_file>`, it dumps the remaining `<parameter=...>` tags into `delta.content`. `readXmlTag` now tolerates optional leading/trailing quotes (`"` or `'`) and whitespace in `<tag=value>` and `name=...` attributes and returns `undefined` instead of stalling with `incomplete` when a non-identifier character follows `=`.
  3. `stream-pump.ts` now accumulates `extractedParams` across the stream attempt, flushes `router`, `heldAnswer`, `pendingTextEmbeddedContent`, and `pendingThinkingEmbeddedContent` before `toolAggregator.flushRemaining`, binds unscoped extracted parameters in `ToolCallStreamAggregator.recordExtractedParameters` to active or subsequent tool calls within the same attempt, and falls back to `findBestMatchingTool` (or records a `missing_payload` skip to trigger an `invalid_tool_call` retry) when standalone `<parameter=...>` tags arrive without a `<function=...>` header or `delta.tool_calls` entry.
  4. `reportPart` in `stream-pump.ts` now sets `reportedVisibleContent = true` only when a `LanguageModelTextPart` contains non-whitespace characters (`part.value.trim().length > 0`) or a `LanguageModelToolCallPart` is emitted, so whitespace-only `delta.content` chunks (`"\n\n"`) no longer suppress `isReasoningOnly` retries, `willRetryEmptyStream`, `buildEmptyStreamError`, or mid-stream error failover (`failingAttemptHasVisibleContent`). `shouldHoldAnswer` also checks `toolsOffered && sawReasoning` without gating on `reasoningIsolationExpected`, holding pre-tool text after `reasoning_content` on `StepfunAdapter` as well. `reasoningGuard.add` now runs inside `emitThinking` after `parseTextEmbeddedToolCalls` strips embedded `<tool_call>` payloads (so multi-tool XML blocks folded from `heldAnswer` do not trip `phrase` repetition on tool arguments), and `willRetryRepetitionLoop` in `attempt-retry.ts` checks `!result.emittedToolCall` so a turn that already emitted tool calls does not fire a duplicate retry attempt. Resolves #53.

## [1.9.0] - 2026-10-23

### Added

- **MiniMax M3.1 Flash (`src/models/catalog.ts`, `src/models/adapters/minimax.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/model-capability-matrix.test.ts`, `tests/model-profile.test.ts`).** `minimaxai/minimax-m3.1-flash` added to `MODEL_LIST` with `contextWindow: 262144`, `maxOutputTokens: 65536`, tools and vision, and the `minimax` `CatalogAdapterId`. While the model card prose mentions architectural support up to 1M tokens depending on serving configuration, the hosted NIM endpoint metadata (`attributes.specifications.contextLength: 262144`) and live probes on 2026-10-23 confirm a hard server limit of 262,144 tokens (`prompt_tokens + max_tokens <= 262144`), and the OpenAPI schema and playground cap `max_tokens` at 65,536 (recommended temperature 1.0, top_p 0.95). In the Hugging Face `chat_template.jinja`, thinking is always adaptive (`Current thinking mode: adaptive`) and cannot be turned off (`thinking_mode` and `enable_thinking` are ignored; even `reasoning_effort: "none"` or `"minimal"` produced 889 and 1,023 reasoning tokens on a multi-step counting task). Effort is controlled via `chat_template_kwargs.reasoning_effort` (`low`, `medium`, `high`, `xhigh`, `max`), which injects `<effort>…</effort>` into the prompt (+9 prompt tokens for single-token levels) and scales reasoning depth (`low`: 109 reasoning tokens, `high`: 183, `max`: 225 on the same prompt). Reasoning arrives in `delta.reasoning_content` with `usage.completion_tokens_details.reasoning_tokens` populated and never leaks `<mm:think>` into `content`; on trivial turns (`"Hi"`), adaptive mode emits 0 reasoning tokens and answers directly. Streamed native parallel `tool_calls`, tool-result round trips without `reasoning_content` on the assistant message, and base64 PNG `image_url` data URIs all verified on hosted NIM. `MinimaxAdapter` exposes `["low", "medium", "high", "xhigh", "max"]` with `reasoningParameterFormat: "chat_template_kwargs"`, mapping `withReasoningOff` (`"none"`) to `"low"`. `sync:manifest` added the id to the settings enums (including `fallback.visionModel`) and `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 32. Docs list its Artificial Analysis Intelligence Index as 43, between Step 5 Preview and GLM 5.3 Flash. Addresses #50.

### Fixed

- **Structured JSON context overflow classification (`src/api/errors.ts`, `tests/context-window-overflow.test.ts`).** Hosted NIM returns `{"message":"Invalid request","type":"Bad Request","code":400,"details":{"type":"context_length","limit":262144,"actual":262323}}` when `prompt_tokens + max_tokens` exceeds the endpoint's context window on `minimaxai/minimax-m3.1-flash`. `CONTEXT_OVERFLOW_PATTERNS` now matches `"type":"context_length"`, and `parseContextOverflowDetail` extracts `reportedMaximum` from `"limit":N` alongside `actualUsage` from `"actual":N`, so overflow compaction triggers instead of failing with `invalid_request`.

## [1.8.1] - 2026-10-21

### Removed

- **Nemotron 3 Super end of life (`src/models/catalog.ts`, `src/models/adapters/nemotron-super.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `.github/ISSUE_TEMPLATE/bug_report.yml`, `tests/*`).** `nvidia/nemotron-3-super-120b-a12b` reaches its `deprecationDate` of 2026-10-19 and is removed from `MODEL_LIST`. Probed the same day, it was still listed in `/v1/models` and still answered `POST /chat/completions` with 200. Probed again on 2026-10-21: still listed in `/v1/models`, but every `POST /chat/completions` (plain, `enable_thinking` + `low_effort`, tools) returns 404 `Function '…': Not found for account`, while Lightning with the same key returns 200. `sync:manifest` dropped it from the settings enums and `CURATED_MODEL_IDS` and bumped `MODELS_CACHE_VERSION` to 31. A leftover `fallback.*` / `summarizationModel` value fails the catalog check in `sanitizeKnownModelId` and resolves to the default. Unlike `KimiAdapter` after Kimi K3, `NemotronSuperAdapter` (the `low_effort` mapping) and the `nemotron-super` `CatalogAdapterId` are deleted: its regex matched only `nemotron-3-super`, and Nemotron 3.5 Super VL already has its own `NemotronSuperVlAdapter` because `low_effort` does nothing there. An uncatalogued `nemotron-3-super` id would now get the generic `NemotronAdapter`. The Super row left the capability matrix, and its adapter and card-compliance tests are gone. The repetition guard tests and comments about the Super 120B loop from #7 keep the old name.

## [1.8.0] - 2026-10-16

### Added

- **Retirement countdown in the model picker (`src/models/catalog.ts`, `src/models/deprecation.ts`, `src/models/discovery.ts`, `src/provider/chat-provider.ts`, `src/extension.ts`, `tests/deprecation.test.ts`).** `NvidiaModelCatalogEntry` gains an optional `deprecationDate` (`YYYY-MM-DD`, UTC). NIM's `/v1/models` returns only `id`, `object`, `created` and `owned_by`, so the date is curated by hand. `mapToChatInformation(models, now)` appends a countdown to `name` via `formatDeprecatedModelName` (`(retires in N days)`, `(retires tomorrow)`, `(retires today)`, `(retired)`) and sets `warningText.deprecation` from `formatDeprecationWarning`, which includes the full date. `tooltip` keeps the plain display name. `warningText` belongs to the proposed `chatProvider` API, but `extHostLanguageModels` copies it without a proposal check, as it does `maxContextWindowTokens` and `configurationSchema`. The 1.142 picker shows it as a warning banner in the model card of Local sessions only. In Copilot harness sessions `agentHostByokLmHandler.listModels` forwards only name, limits, vision and reasoning efforts in `IByokLmModelInfo`, and `agentHostLanguageModelProvider` rebuilds `warningText` from agent host notices, so the name is the only place the countdown appears there. Turn messages that use `model.name` (fallback, overflow and filter notices) carry the suffix too. `scheduleDeprecationCountdownRefresh` (registered in `activate`, disposed with the extension) calls the new `NimChatModelProvider.refreshPickerInfo()` at each midnight UTC. That method only fires `onDidChangeLanguageModelChatInformation` and leaves the model, runtime-info and context-limit caches alone. The timer is `unref()`ed so it never keeps a process alive, and no timer is created while no curated model has a date. `deprecationDate` is read from `MODEL_LIST` at picker time and is not stored in the normalized model cache, so it is left out of `getCatalogDigest()`, and adding a date needs no `MODELS_CACHE_VERSION` bump.
- **Retirement dates for Nemotron 3 Super and GLM 5.3 (`src/models/catalog.ts`).** `nvidia/nemotron-3-super-120b-a12b` gets `deprecationDate: "2026-10-19"` and `z-ai/glm-5.3` gets `"2026-10-27"`. Source, checked 2026-10-15: the `DEPRECATION` endpoint attribute and the `deprecationNotice` ("This API will be deprecated on MM/DD/YYYY. It will no longer be supported after MM/DD/YYYY.") on their build.nvidia.com model pages. The pages of the other seven curated models carry neither field. `/v1/models` still lists both models.
- **Model icons in the picker (`src/models/discovery.ts`, `__mocks__/vscode.ts`, `tests/deprecation.test.ts`).** `mapToChatInformation` sets `statusIcon` to `ThemeIcon("zap")` for every curated model, or to `ThemeIcon("warning")` when `formatDeprecationWarning` returns a countdown. `statusIcon` comes from the proposed `chatProvider` API, but `extHostLanguageModels` copies it without a proposal check. In 1.142 `getModelPickerIcon` prefers it over the generic sparkle that `getModelProviderIcon` gives BYOK models, so it shows on list rows and the model button. When `statusIcon` and `tooltip` are both set, the button hover appends the tooltip. The provider tab icon still comes from `getProviderIconForIdentity("NVIDIA NIM")` (sparkle); the `icon` contribution property that would change it is not in 1.142. Copilot harness sessions rebuild `statusIcon` from agent host notices, so they keep the sparkle. The `vscode` mock gains `ThemeIcon`.
- **Retirement date check in CI (`scripts/check-deprecations.mjs`, `.github/workflows/track-models.yml`, `package.json`, `.gitignore`).** New `npm run check:deprecations` loads the compiled `MODEL_LIST`, opens each model's build.nvidia.com page (the id as is, then with dots turned into dashes, e.g. `z-ai/glm-5-3`; `SLUG_OVERRIDES` for anything else), and reads the date from `deprecationNotice`, or from the endpoint attribute `DEPRECATION` when there is no notice. An unknown slug still answers HTTP 200, so a page counts only when it carries `"isDeprecated":`. Each model is reported as `ok`, `missing` (NVIDIA has a date, the catalog does not), `differs`, `no-nvidia-date`, or `unreachable`. A notice and attribute that disagree are flagged, as is `isDeprecated: true`. Exit code 1 means any mismatch and 2 a script error. Unreachable pages only produce a `::warning::` annotation and never fail the check. With `--report <file>` it writes a Markdown table. A new `deprecations` job in `track-models.yml` (every 12 hours, next to the snapshot job) runs `npm ci`, `npm run compile` and the check. On a mismatch the job fails, and the job opens the issue "NVIDIA NIM retirement dates out of sync", or updates its body if that issue is already open. It never edits the catalog. Checked locally on 2026-10-15: all nine models match. With a date removed and another shifted in `out/`, the check reported `missing` and `differs`, and a nonexistent id came out `unreachable`.

## [1.7.0] - 2026-10-15

### Added

- **Step 5 Preview (`src/models/catalog.ts`, `src/models/adapters/stepfun.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `tests/model-capability-matrix.test.ts`).** `stepfun-ai/step-5-preview` added to `MODEL_LIST` with `contextWindow: 1048576`, `maxOutputTokens: 262144`, tools and vision, and a new `stepfun` `CatalogAdapterId`. Live probes on 2026-10-15: a 1,048,576-token context was accepted and 1.1M rejected; `max_tokens` is validated only against 1,048,576 and prompt + `max_tokens` is not checked. The model card published later that day lists output up to 1M and recommends temperature 1.0 / top_p 0.95 (the adapter defaults) but documents no reasoning parameter, and the NIM API reference page still returns 404. Because `maxInputTokens` is `contextWindow - maxOutputTokens - margin`, output is capped at 262144 (as DeepSeek V4.1 Flash) to keep about 776K input at the default 1% margin; reasoning cannot be bounded and used up to 32K on the hardest probe task. Native `tool_calls` (parallel and streamed) work, and tool-result round trips need no `reasoning_content` workaround. Image input via `image_url` data URIs works. Reasoning always arrives in `reasoning_content`. `StepfunAdapter` is a bare `BaseModelAdapter` (no `applyReasoningMode`, `reasoningParameterFormat: "none"`): the gateway accepts any string for `reasoning_effort` (even an unknown value returns 200) but no level changed reasoning length: on a multi-step counting task, 3 runs each of no parameter, `minimal` through `max`, and `chat_template_kwargs.reasoning_effort` averaged 8.9k–18.6k completion tokens in no level order (`low` above `max`), with up to 2x spread between runs of one setting; `usage.completion_tokens_details.reasoning_tokens` is always 0, and `reasoning_effort: "none"` or `chat_template_kwargs` `enable_thinking` / `thinking: false` keep the model reasoning while moving the trace into `content` behind a bare `</think>`. As a result `withReasoningOff` is a no-op for it, so summarization and image analysis calls still reason. Temperature 1.5 produced garbage; the default 1.0 cap stays. `sync:manifest` added the id to the settings enums (including `fallback.visionModel`) and `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 26 (29 after the output cap rose to 262144). Docs list its Artificial Analysis Intelligence Index as 44, between GLM 5.3 and GLM 5.3 Flash. Addresses #46.
- **Nemotron 3.5 Super VL (`src/models/catalog.ts`, `src/models/adapters/nemotron-super.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `tests/model-capability-matrix.test.ts`).** `nvidia/nemotron-3.5-super-vl-120b-a12b` (released 2026-10-15) added with `contextWindow: 1048576` (`max_tokens` is validated against 1,048,576), `maxOutputTokens: 131072`, tools and vision, and a new `nemotron-super-vl` `CatalogAdapterId`. The playground offers none/low/high like Super 3, but `NemotronSuperAdapter`'s `low_effort` does nothing here: unknown `chat_template_kwargs` keys are dropped, and on a multi-step counting task (2 runs each) `low_effort` reasoned 14.6K–16.3K tokens against 11.6K–14.4K for plain `enable_thinking`, while `reasoning_effort: "low"` / `"high"` gave 16.2K–18.6K / 24.4K–27.3K. `chat_template_kwargs.reasoning_budget` is the only working bound: 2048 cut reasoning at exactly 2047 tokens and the model answered right after. `NemotronSuperVlAdapter` therefore maps `none` to `enable_thinking: false`, `low` to `enable_thinking: true` plus `reasoning_budget: min(8192, max_tokens / 2)` (`SUPER_VL_LOW_REASONING_BUDGET`), and `high` to `enable_thinking: true` with no budget. Other live findings: reasoning arrives in `reasoning_content` and `usage.completion_tokens_details.reasoning_tokens` is reported; `enable_thinking: false` turns reasoning off cleanly with no `</think>` in `content`; `reasoning_effort` is validated (`none`…`max`); four parallel native `tool_calls` stream correctly, tool-result round trips work with or without `reasoning_content`, and `tool_choice: "required"` is honored; images cost at least 259 tokens, below the 28 px patch formula for large images. `sync:manifest` added the id to the settings enums (including `fallback.visionModel`) and `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 28. Docs list its Artificial Analysis Intelligence Index as 26, between DeepSeek V4.1 Flash and Nemotron 3 Ultra. Addresses #47.

### Changed

- **Nemotron display names without parameter counts (`src/models/catalog.ts`, docs, tests).** `MODEL_LIST` display names are now `Nemotron 3 Ultra`, `Nemotron 3 Super`, `Nemotron 3.5 Lightning` and `Nemotron 3.5 Super VL` (were `… 550B`, `… 120B`, `… 30B`, `… 120B`). Settings and stored selections use model ids, so they are unaffected. The catalog digest changed, so `sync:manifest` bumped `MODELS_CACHE_VERSION` to 30 and cached model lists re-normalize with the new names. Code comments and test titles about the Super 120B loop from #7 keep the old name.

### Removed

- **Kimi K3 end of life (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, docs, `tests/*`).** `moonshotai/kimi-k3` left `/v1/models`, and `POST /chat/completions` returns `410 Gone` ("reached its end of life on 2026-10-15T08:00:00Z"). Removed from `MODEL_LIST`; `sync:manifest` dropped it from the settings enums and `CURATED_MODEL_IDS` and bumped `MODELS_CACHE_VERSION` to 25. A leftover `fallback.*` / `summarizationModel` value fails the catalog check in `sanitizeKnownModelId` and resolves to the default. `KimiAdapter`, the `kimi` `CatalogAdapterId` and its family regex stay for a future Kimi model. Tests that used the catalog entry now use GLM 5.3 / GLM 5.3 Flash; the Kimi row left the capability matrix, adapter tests still dispatch by id. Addresses #46.

### Fixed

- **Token estimate calibrated against NIM `usage.prompt_tokens` (`src/messages/token-estimate.ts`).** Measured on 2026-10-15 with `max_tokens: 1` requests across the catalog, as prompt-token deltas over a one-message baseline. Text was already overcounted (0.62–0.85 of the estimate for English, Russian, TypeScript and JSON), so `estimateTokens` is unchanged. Images were counted at `bytes / 750` with a floor of 4, but every vision model bills by pixels: identical tokens for a plain and a noise PNG of the same size (282 KB vs 22 KB), and a 40 KB 1130x317 screenshot cost 420–494 tokens against an estimate of 53. GLM 5.3 Flash and Muse Glimmer match `ceil(w/28) * ceil(h/28) + 2` exactly below their caps (~4,100 for Glimmer, ~8,000 for GLM); Step 5 Preview charges at least 171 per image and Nemotron 3.5 Super VL at least 259, both less than that formula for large images. New `readImageSize` reads PNG, GIF, JPEG (first 256 KB) and WebP (VP8/VP8L/VP8X) headers; images cost `ceil(w/28) * ceil(h/28) + 2` clamped to `IMAGE_TOKEN_FLOOR` (260) and `IMAGE_TOKEN_CAP` (8192), and unreadable headers or non-base64 data URLs cost a 1920x1080 image (`IMAGE_UNKNOWN_SIZE_TOKENS`, 2693). `IMAGE_BYTES_PER_TOKEN` is removed. Each message now adds `MESSAGE_OVERHEAD_TOKENS` (7; measured 3–7 per message of chat template) in `estimateMessageTokens` and in its `estimateNimMessagesTokensByCategory` category, and each tool schema adds `TOOL_OVERHEAD_TOKENS` (32; up to 31 measured on Nemotron). This is the undercount seen after a 157K→38K Glimmer compaction on 2026-10-14 (NIM reported ~1.4x our estimate), and it is what let a real prompt pass Glimmer's 131,072-token limit, where NIM answers a bare HTTP 500 that `classifyApiError` treats as `server_error`, so overflow compaction never ran. No 500-specific handling is added; the estimate now keeps such prompts under the limit. DeepSeek V4.1 Flash image costs are unmeasured (its endpoint timed out on every request) and use the same formula. Tests: new `tests/token-estimate.test.ts`; overhead added to expectations in `utils`, `chat-provider.token-count`, `summarizer` and `chat-provider.stream`.
- **Agents window claim (`README.md`).** Section 5 said models "work natively" in the Agents window. The extension does not activate there: the 2026-10-15 attempt with `capabilities.agentsWindow.supported` and the `agentsWindowActivation` proposal was reverted, and `onLanguageModelChatProvider` never fires in that window. The section now covers Copilot harness sessions in the regular chat view (`chat.agentHost.byokModels.enabled`), links the troubleshooting section, and states the Agents window is unsupported.
- **Bug report model list (`.github/ISSUE_TEMPLATE/bug_report.yml`).** The dropdown still offered `deepseek-ai/deepseek-v4-flash-0731`, removed in 1.1.2, and lacked `deepseek-ai/deepseek-v4.1-flash` and `stepfun-ai/step-5-preview`. It now matches `MODEL_LIST`.

## [1.6.1] - 2026-10-14

### Fixed

- **Stream-end tail in the text tool parser (`src/tools/embedded-parser.ts`).** With `atStreamEnd`, a trailing partial-token prefix (e.g. a closing ` ``` ` without a newline, or `<p`) is now emitted as text. Before, it came back as `incompleteText`, and the answer path in `stream-pump.ts` drops `incompleteText` unless it names a tool. An XML construct still incomplete at stream end stays in `incompleteText` only when `getIncompleteTextToolCallName` finds a name, so truncated calls are still reported as skipped.
- **Images in tool results (`src/messages/parts.ts`, `converter.ts`, `token-estimate.ts`).** `getToolResultTexts` fell through to `JSON.stringify` for image `LanguageModelDataPart`s, producing an index-keyed byte dump. Image and other binary parts now become `[Image: image/png, 245 KB]` / `[Binary data: …]` placeholders. For `supportsVision` models, `getToolResultImages` collects them and `convertMessages` appends them as `image_url` parts in a user message after the tool messages, since OpenAI-style `tool` messages carry text only. Oversized images keep only the placeholder instead of failing the request. `estimatePartTokens` counts tool-result images.
- **XML text tool calls (`src/tools/xml-tool-scanner.ts`, `embedded-parser.ts`, `json-tool-scanner.ts`, `stream-pump.ts`).** `readXmlTag` returns `incomplete` for a chunk that ends inside `name="…`, so the fragment is held instead of leaking as text. `findXmlConstructStart` / `findJsonConstructStart` take a `from` offset and the parser skips candidates inside a code fence, so a fenced example no longer hides a later real call. `scanToolRegion` commits at stream end when only closing tags are missing (server stop on `</tool_call>`). New `TextParseContext` tracks fence parity and the current line of emitted text per channel; `stream-pump.ts` passes its `prefix()` as `contextPrefix`, so a fence opened in an earlier delta still protects examples in later deltas.
- **Newest message kept out of the summary (`src/models/summarizer.ts`).** `splitMessagesForSummarization` broke on the first message over `maxRecentTokens`, so a newest message larger than the whole recent budget set `splitIndex` to the end and every turn went to `oldMessages`; `compactConversationHistory` then returned `[system, summary]` only. The newest non-system message now stays in `recentMessages` as long as it fits `maxNewestTokens`, which `compactAndFit` sets to the whole message budget. Without that bound a newest message larger than the context (a 33 MB attached log, about 12M tokens) was kept verbatim, truncation could not drop it, and the request failed with `token_limit` on every failover model.
- **Per-attempt connection deadline (`src/api/client.ts`).** `streamChatCompletion` wrapped all of `fetchWithRetry` in one `withRequestTimeout`, so the `waitForRetry` backoff (including `Retry-After`) counted against `firstTokenTimeoutSeconds` and a 429 ended as a "connection" `TimeoutError`. `fetchWithRetry` takes `{ attemptTimeoutMs }` and arms the deadline around each `fetch` only; backoff waits on the caller's signal. A hung attempt still fails at once with `TimeoutError`, not retried.
- **Non-string model ids in settings (`src/shared/config.ts`).** `sanitizeKnownModelId` called `.trim()` on whatever `config.get` returned, and the schema default does not apply to an explicit `null`, so `"nvidia-nim.fallback.model": null` threw in `getNimConfig` on every request. It now accepts `unknown` and falls back to the default. Catalog checks there and in `fallback.priorityList` use `Object.hasOwn`, so `toString` and other inherited keys no longer pass.
- **Summarizer input keeps the newest old turns (`src/models/summarizer.ts`).** `messagesToText` filled its 48,000-char budget oldest-first and kept the head of each message, so the turns adjacent to the verbatim recent tail were cut while the notice claimed "Earlier content clipped". It now walks newest-first, keeps the tail of the boundary message (`takeTailPreservingSurrogates`), and puts the notice at the start.
- **No cross-group key fallback (`src/provider/chat-provider.ts`).** `resolveForModel` deliberately returns `undefined` for a model whose binding marker points at a removed or changed group, but `ensureApiKey` then called `resolveForTool()`, which returns the only remaining runtime key, and rebound the model to it. Every other case where `resolveForModel` returns nothing also returns nothing from `resolveForTool()`, so the fallback is removed from `ensureApiKey` and from the failover hop; such a model now goes to the key prompt.
- **Session log cap counts object events (`src/shared/logging.ts`).** `eventSize` charged every non-string value 128 chars, so `logUserMessages` request bodies bypassed `MAX_SESSION_CHARS` and up to 1,000 of them stayed in memory. Object values now count at their `JSON.stringify` length, computed once and kept in `sessionEventSizes`. With honest sizes, one request body over the 256 KB cap evicted every event including itself, so `fitEvent` caps a single event at `MAX_SESSION_CHARS / 4` by keeping the tail of its serialized value behind an `…[N chars omitted]` marker, and `evictOldestSessionEvent` removes the oldest `chunk` / `messages` event before any technical one.
- **History loop breaker counts only hanging preambles (`src/provider/loop-breaker.ts`, `src/tools/tool-call-repeats.ts`).** `detectHistoryLoop` read the first line of every assistant message, so three openers such as "now i" or "here is" in the last five messages injected a false "repeated the preamble" turn into healthy agent runs and Q&A. It now counts only turns with no tool call whose text ends in a colon (`extractHangingPreamble`), the #13 pattern of a turn that stops on "Let me …:". Both the whole-line and the two-word prefix checks run on that list, still across user turns, since each hanging preamble ends the Copilot turn. `recentInjectedLoops` keys include the current task (new `findTaskStartIndex`, shared with `replayTaskToolCalls`), so the two-breaker budget resets with each typed user message instead of lasting the session, and the count is stored only after `applyBudget` succeeds, so a breaker dropped for `token_limit` is not followed by an escalation.
- **Local-by-default instructions (`docs/troubleshooting.md`).** `chat.defaultToCopilotHarness: false` alone does not keep users on Local. In VS Code 1.141 `Ike()` (workbench) skips a remembered `chat.userSelectedSessionType` of Local when `chat.editor.preferCopilotHarness` is on, and maps a computed Local default to `AgentHostCopilot` (`selectionReason: "copilotPreference"`). Both settings are `experiment: { mode: "startup" }`, so ExP can enable either one. The guide now lists both overrides, `chat.editor.localAgent.enabled: true` for when the experiment hides Local from the picker, and the `ChatEditorPreferCopilotHarness` policy, which users cannot override. Addresses #40.

## [1.6.0] - 2026-10-11

### Added

- **Leaked template token notice (`src/tools/embedded-parser.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`).** `countLeakedTemplateTokens` counts `<|word|>` / `<｜word｜>` tokens left in visible text after `stripKnownControlText`, skipping fenced (including unclosed) and inline code. `StreamAttemptResult.leakedTemplateTokens` runs it over `lastVisibleText` (last 8,192 chars) once per attempt. The turn executor sums it across attempts. When the total reaches `LEAKED_TEMPLATE_TOKEN_THRESHOLD` (2) and the turn made no tool call, it appends a `> **NVIDIA NIM:**` notice suggesting a model switch and writes a `leakedTokens` output log line. Detection is post-hoc: the reply is already on screen, and in #37 the Kimi K3 deployment was degraded for every request, so a retry or failover before display was not worth holding back every reply. Tests: `tools-parser.test.ts` (counting, code exclusion), `chat-provider.stream.test.ts` (notice on a garbled reply, none when tokens are quoted). Addresses #37.
- **Copilot vs Local harness section (`docs/troubleshooting.md`, `docs/images/harness-selector.png`).** VS Code 1.141 moves new sessions to the Copilot harness through the `chat.defaultToCopilotHarness` / `chat.editor.preferCopilotHarness` experiments (`experiment: { mode: "startup" }`, default `false`), so users land there without changing settings. The section lists what differs for BYOK models: the agent host builds their `configSchema` from `reasoningEffort` only (`AgentHostByokLmHandler.listModels`), so `contextSize` never reaches the picker; the loopback BYOK proxy replies only after the `vscode.lm` call completes; Copilot requests from every window go to the first window. It shows the harness selector with an annotated screenshot and the `chat.defaultToCopilotHarness: false` override. Addresses #40.

### Changed

- **ResourceExhausted cooldown removed (`src/provider/chat-provider.ts`).** `saturatedModelUntil`, `markModelSaturated`, `saturatedCooldownMs`, `createSaturatedModelError`, `SATURATED_MODEL_OPERATION` and `MODEL_CAPACITY_COOLDOWN_MS` are gone. Since 1.5.0 a capacity error is classified `rate_limited` and fails over without transient retries, so calling a still-saturated model costs one fast failed request; the 2-minute skip saved only that, while keeping users off their picked model long after the overload, which in practice usually clears within seconds. The capacity classification in `errors.ts` / `client.ts` and the "Overloaded" fallback label stay. `chat-provider.info.test.ts`: the cooldown case now checks that the next turn calls the picked model again. `docs/troubleshooting.md` updated. Addresses #37.

### Fixed

- **`NVIDIA NIM:` notices stripped from history (`src/messages/converter.ts`).** `stripFallbackNotices` only matched `⚡ NVIDIA NIM Fallback:` banners, so the leaked-token notice and the repeated-tool-call notice went back to the model with the assistant turn. In a manual test Muse Glimmer copied the leaked-token notice into its next two replies, rewording it each time. The pattern now also matches `> **NVIDIA NIM:**` blockquotes. `utils.test.ts` covers a notice appended after the answer.

## [1.5.0] - 2026-10-10

### Added

- **Tool-call trail in turn reports (`src/shared/turn-report.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`).** `StreamAttemptResult.emittedToolCalls` collects `{ id, name }` for every `LanguageModelToolCallPart` handed to VS Code. `TurnReport` gains `emittedToolCalls`; `reusedToolCallIds` (emitted ids already in the request history's assistant `tool_calls` or repeated within the reply, omitted when empty); `requestTail` (`user` / `tool_result` / `assistant`, read from the host's last `LanguageModelChatMessage` rather than the NIM body, since retries append nudges); and `harness` (`copilot` when the tool set has `view` + `edit` + `bash` or `powershell`, `local` for `read_file` / `run_in_terminal` / `replace_string_in_file`). In #29 every request ended with `tool_calls` and no further request arrived, but the report could not show which call the Copilot harness stopped after. Addresses #29.

### Changed

- **Empty diagnostics warning names the first window (`src/extension.ts`).** VS Code 1.140 runs Copilot sessions in a single agent host process shared by all windows. That process sends `vscode.lm` requests through the extension host of the first window it connected to. Turn reports and session events live in module memory per extension host, so `saveSessionLogs` / `saveLastTurnReport` in any other window find nothing. This showed up when testing an Extension Development Host next to a window running the Marketplace build: the requests went to the Marketplace build. Both empty warnings now share `EMPTY_DIAGNOSTICS_HINT`, which says to run the command in the window opened first. `docs/troubleshooting.md` says the same. Addresses #29.

### Fixed

- **Loop-breaker marker tags removed from model-visible text (`src/provider/loop-breaker.ts`).** `LOOP_BREAKER_MARKER` (`[NIM_LOOP_BREAKER]`) and `LOOP_BREAKER_ESCALATION_MARKER` (`[NIM_LOOP_BREAKER_GO]`) were prefixed to every retry nudge and history breaker, and GLM-5.3 on Max read them as part of the instruction. Both constants, `hasLoopBreaker`, `hasEscalatedLoopBreaker` and `messagesContainMarker` are deleted. Injected turns live only in the HTTP body and never return in Copilot history, so the marker scan could only match text the model echoed back; escalation now relies on `recentInjectedLoops` alone (first detection: standard breaker, second: `HISTORY_LOOP_ESCALATION_NUDGE`, then nothing), which is what the sequential-turn path already did. Addresses #34.
- **Mid-think retries carry the reasoning tail (`src/provider/stream-pump.ts`, `src/provider/loop-breaker.ts`, `src/provider/turn-executor.ts`, `src/provider/attempt-loop.ts`).** `StreamAttemptResult.lastReasoningText` keeps the last 8,192 chars of reasoning per attempt. `dispatchAttemptOutcome` replays only `lastVisibleText`, so a `stream_timeout`, `stream_dropped`, `output_truncated` or `reasoning_only` retry with no visible text and no tool call used to send "continue from where you left off" with nothing to continue from, and the model restarted the think; with `maxLoopContinues` 2 this could end in `[EMPTY_STREAM]` and a failover hop. `buildLoopBreakerNudge(reason, { reasoningTail, reasoningLoop })` now quotes the tail (capped at `MAX_NUDGE_REASONING_TAIL_CHARS` = 4,000, cut at a word boundary) for those reasons. A `repetition_loop` tripped by the reasoning guard before visible text gets `REASONING_LOOP_NUDGE` and no quote, so the loop is not fed back. `AttemptLoopState.retryNudgeFallback` holds the plain nudge, tried when the quoted one does not fit `applyBudget`; other nudge assignments clear it. Addresses #34.
- **Tests.** `loop-breaker.test.ts`: marker assertions replaced with content checks, the two marker-seeded escalation cases removed (the in-memory escalation case stays), new `buildLoopBreakerNudge` cases (no `[NIM_` tags for any reason, tail quoted for a stall and a reasoning-only reply, tail capped with its end kept, no quote for `hanging_colon`, no quote for a reasoning loop). `turn-executor.test.ts`: the nudge receives the reasoning tail after a mid-think stall. `chat-provider.stream.test.ts`: retry bodies carry no marker, a GLM-5.3 stall mid-think quotes the reasoning back, the reasoning-loop retry says the think was repeating without quoting it, and the reasoning-only retry includes the reasoning.
- **ResourceExhausted is a capacity error (`src/api/errors.ts`, `src/api/client.ts`, `src/provider/chat-provider.ts`, `src/provider/fallback-orchestrator.ts`).** NIM answers a model with no free workers with HTTP 500 or 503 and `ResourceExhausted: Worker local total request limit reached (16/16)`. As `server_error` it got 3 in-turn transient retries (a 503 also got HTTP-level retries with the 3x 503 multiplier) before failover, about 12 s per turn, and every following turn started on the same saturated model. While testing Nemotron 3 Nano Omni, all three turns of a Copilot session paid that cost. `classifyApiError` now maps a 5xx whose detail matches `MODEL_CAPACITY_PATTERN` to `rate_limited` with an "at capacity" cause, which skips the transient retries. `fetchWithRetry` peeks at a 503 body and throws at once on a match, and passes the peeked detail on, so a final plain 503 keeps its body. `NimChatModelProvider` records saturated models in `saturatedModelUntil` for `MODEL_CAPACITY_COOLDOWN_MS` (2 min). When `fallback.enabled` is on, it throws a synthetic `rate_limited` error (`operation: "saturated_model"`) for them on the first pass of the chain, so the turn hops without a request. After a chain restart every candidate gets a real request. With failover off the picked model is always called. `fallbackCapacityLabel` reports capacity errors as "Overloaded".

## [1.4.1] - 2026-10-05

### Fixed

- **Nemotron 3 Super 120B restored (`src/models/catalog.ts`, `src/models/adapters/nemotron-super.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`).** `nvidia/nemotron-3-super-120b-a12b` reappeared in `/v1/models` on 2026-10-04 (Resolves #26) and serves again: a plain completion and a streamed `enable_thinking` + `low_effort` request both return 200 with reasoning split into `reasoning_content`. The catalog entry (1M context, 32,768 output) and `NemotronSuperAdapter` (`none` / `low` / `high` via `chat_template_kwargs`) come back unchanged from 1.3.x, registered under `nemotron-super` and in the family list ahead of the generic Nemotron adapter. `FALLBACK_MODEL_ID` stays Lightning, so `fallback.model` and `context.summarizationModel` defaults do not move; `sync:manifest` re-added the id to the three enums and bumped `MODELS_CACHE_VERSION` to 24. If the model is retired again, the session 410 memory skips it. Capability-matrix, model-profile and model-card tests restored.
- **Picker reasoning key renamed to `reasoningEffort` (`src/models/discovery.ts`, `src/provider/request-builder.ts`).** In VS Code 1.140 the agent host that runs Copilot sessions lists BYOK models with `supportedReasoningEfforts` / `defaultReasoningEffort` taken only from `configurationSchema.properties.reasoningEffort`, and sends the choice back as `configuration.reasoningEffort`; it never reads other keys and has no `contextSize` support. Our property was `reasoningMode`, so Copilot sessions showed no effort picker and always ran the schema default. The property is now `reasoningEffort` (same enum, labels, `navigation` group and setting-driven default), and `readConfiguredReasoningMode` reads `modelConfiguration.reasoningEffort` first, then the legacy `reasoningMode`. VS Code drops saved configuration keys missing from the schema, so earlier picker choices reset once. Tests cover the exposed property and both keys.

## [1.4.0] - 2026-10-03

### Changed

- **Nemotron 3 Super 120B removed; Lightning is the default fallback and summarizer (`src/models/catalog.ts`, `src/models/adapters/index.ts`, `src/models/adapters/nemotron-super.ts` deleted, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`).** `nvidia/nemotron-3-super-120b-a12b` answers HTTP 410 since its end of life at 2026-10-03T09:00:00Z (seen in a session report: every agent step after 09:00 hit the 410, then last-resorted to Lightning because the configured fallback was the dead model itself). The entry is dropped from `MODEL_LIST`, the `nemotron-super` adapter id and `NemotronSuperAdapter` are deleted (no catalog entry used them any more), and `FALLBACK_MODEL_ID` is now `nvidia/nemotron-3.5-lightning-30b-a3b`, which also sets `DEFAULT_CONTEXT_CONFIG.summarizationModel`. `npm run sync:manifest` removed the id from the `fallback.model` / `context.summarizationModel` enums, switched both defaults, updated `CURATED_MODEL_IDS`, and bumped `MODELS_CACHE_VERSION` to 23 so cached model lists drop the entry. Explicit user settings that still name the old id fall through `sanitizeKnownModelId` to the new default with a warning. README, `docs/models.md`, `docs/configuration.md`, `docs/failover.md`, `docs/context-management.md`, `docs/getting-started.md`, and `docs/troubleshooting.md` updated.
- **Session memory for HTTP 410 models (`src/provider/chat-provider.ts`).** `NimChatModelProvider.retiredModelIds` records any model whose request fails with `model_unavailable` and status 410 (`markModelRetired`, which logs once and fires `onDidChangeLanguageModelChatInformation`). On later hops the provider throws `createRetiredModelError` (status 410, operation `retired_model`) before calling the API, so the turn goes straight into the failover branch; `reportFallbackHop` gets `quiet: true` for these and skips the chat banner and the notification, keeping only the output-channel line. `withoutRetiredModels` filters both `provideLanguageModelChatInformation` (picker) and the `getFallbackModel` candidate list. 404 is not remembered. Memory only, cleared on restart.
- **One same-model nudge for reasoning-only replies (`src/provider/attempt-retry.ts`, `src/provider/loop-breaker.ts`, `src/provider/attempt-loop.ts`, `src/provider/turn-executor.ts`).** New `LoopRetryReason` `reasoning_only`: an attempt with `sawReasoning`, no visible content, no tool call, no repetition trip, not `timedOut` / `streamDropped`, and `finish_reason: stop` retries once on the same model with a `LOOP_BREAKER_NUDGES.reasoning_only` message. `AttemptRetryFacts.reasoningOnlyRetryUsed` (from `retryReasonHistory`) caps it at one per turn, and it spends the regular `maxLoopContinues` budget. A second reasoning-only reply still ends in `[EMPTY_STREAM]` and fails over as before. The earlier "do not multi-retry" rule targeted server stalls mid-thinking; those still go through the timeout / dropped-stream paths. The session report showed Lightning stopping after 199 reasoning tokens and the turn failing over to DeepSeek V4.1 Flash with a 103k-token context.
- **Invalid native tool calls are forwarded for model-side feedback (`src/provider/tool-call-aggregator.ts`).** At stream end, `tryCompleteToolCall` forwards a call whose repaired arguments still fail schema validation when the tool name is offered (`toolSchemas.has(name)`) and the raw parsed payload carries at least one non-empty required argument. The forward goes through `emitValidatedToolCall`, so the identical-call loop guard (`maxConsecutiveIdenticalCalls`) still applies, and it sets `emittedToolCall`, which ends the `invalid_tool_call` retry/failover cascade for this class: the tool implementation's precise schema error reaches the model through Copilot's agent loop instead. Empty payloads, unoffered tool names such as the hallucinated `str_replace_in_file`, and unparseable arguments keep the skip/retry path. Debug event `Forwarded incomplete tool call for model-side error feedback`. Addresses #22.
- **History-window duplicate suppression removed (`src/provider/tool-call-aggregator.ts`, `src/tools/canonical-key.ts`, `src/tools/parser.ts`).** `emitValidatedToolCall` no longer consults `emittedTextToolCallKeys`, so a re-call of a read completed earlier in the turn window executes again instead of being skipped with reason `duplicate` — the suppressed repeat was the loop that burned invalid-tool retries on Nemotron in the #22 logs. Repeats are now capped by the unified identical-call limit (next entry). `isDuplicateSuppressionEnabled` and `getCompletedToolCallKeys` are deleted along with their re-exports. Addresses #22.
- **Unified identical tool-call limit across agent steps (`src/tools/tool-call-repeats.ts`, `src/provider/tool-call-aggregator.ts`, `src/provider/loop-breaker.ts`, `src/provider/turn-executor.ts`, `src/shared/config.ts`, `package.json`).** New `IdenticalToolCallTracker` counts calls per canonical key (`buildToolCallCanonicalKey`, name plus sorted arguments) and clears every count when a different tool name is called, so same-tool cycles (read A, read B, read A, ...) keep accumulating. `replayTaskToolCalls` seeds it from assistant tool-call parts after the last user turn carrying typed text; tool-result turns and `cache_control` data parts do not start a new task. `ToolCallStreamAggregator` seeds the tracker from `options.messages` and drops a call once its attempted count exceeds `tools.maxConsecutiveIdenticalCalls` (`exceedsIdenticalCallLimit`). This replaces the per-stream consecutive counter, which reset on every request and tripped on the Nth copy (cap 3 let 2 through). A dropped call sets `toolCallLoopKey` and follows the existing `tool_call_loop` auto-continue path. `detectToolCallHistoryLoop` now uses the same replay and takes `{ limit }` instead of `{ windowSize, minRepeats }`: it reports the last call once its count reaches the limit (and is above 1), and `injectHistoryLoopBreaker` / `buildHistoryLoopBreakerContent` receive `maxIdenticalToolCalls` from config. The breaker text now says the next identical call will be dropped. `0` disables both the drop and the history breaker. Default raised from 3 to 4. Closes the cross-step `read_file` re-read loop left open by removing duplicate suppression. Addresses #22.
- **Dead `duplicate` skip reason removed (`src/tools/parser.ts`, `src/tools/invalid-call-messages.ts`).** Nothing produced `SkippedToolCallReason` `"duplicate"` once history-window suppression was gone; its branches in `buildInvalidToolCallRetryMessage` are deleted and the union now reads `"invalid" | "truncated" | "missing_payload"`. `buildInvalidToolCallFallback` had no callers in `src` and is deleted with its re-export.
- **README FAQ: checking NVIDIA NIM service status (`README.md`).** New FAQ entry pointing to the NVIDIA NIM status page. Contributed by @blueheron786 in #23.

### Fixed

- **`explanation` auto-fill on edit tools (`src/tools/argument-repair.ts`).** `fillEditToolExplanation` runs in the `isEditTool` branch of `repairToolArguments` and synthesizes `explanation` when it is the single missing required argument: `Applied edit to <filePath|AbsolutePath|TargetFile|replacements[0].filePath>`, falling back to `Applied edit`. Copilot's edit tool schemas require `explanation` (confirmed in `multi_replace_string_in_file`'s contributed schema), and Nemotron under long context omits it, so every edit call failed `hasRequiredToolArguments` at stream end and the turn exhausted its invalid-tool retries before failover (64 skipped calls in the #22 session log). Calls that also miss a core field such as `filePath` stay invalid. Addresses #22.
- **Truncated tool-call arguments are no longer repaired into runnable calls (`src/provider/tool-call-aggregator.ts`, `src/provider/stream-pump.ts`, `src/tools/invalid-call-messages.ts`).** `runStreamAttempt` passes `flushRemaining({ argumentsMayBeTruncated })` when the stream was cut short: `timedOut`, `streamDropped`, a guard break out of the read loop (`consumptionStoppedEarly`), or `finish_reason` `length` / `content_filter`. `skipTruncatedToolCall` then skips any buffered native call whose arguments fail `parseToolArgumentsStrict`, with the new skip reason `"truncated"`, instead of letting `jsonrepair` close the half-written string. Before, such a call could pass validation with partial content (half of `newString`, a shortened terminal command), and the `explanation` fill made this reachable for Nemotron edits that omit `explanation`. Calls with complete JSON still run, and malformed but finished JSON after a normal end is still repaired. `buildInvalidToolCallRetryMessage` tells the model the call was cut off and to resend it with complete arguments or split long changes; the skip follows the existing `invalid_tool_call` retry path. Addresses #22.
- **Chat notice when the identical-call limit ends a turn (`src/provider/turn-executor.ts`, `src/provider/loop-breaker.ts`, `src/provider/stream-pump.ts`, `src/provider/tool-call-aggregator.ts`).** When the final attempt has `toolCallLoopTripped` and no emitted tool call (auto-continue spent), the turn reports `buildToolCallLoopNotice(toolCallLoopName, maxConsecutiveIdenticalCalls)` and an output-channel line instead of ending with an empty reply. `getToolCallLoop()` now returns `name`, carried as `StreamAttemptResult.toolCallLoopName`.
- **Tests.** The duplicate-suppression cases now assert forwarding (`forwards a duplicate of an already-completed call for re-execution`, `forwards a duplicate of the just-completed tool call for re-execution`, `forwards a duplicate read_file for re-execution instead of retrying it`). New aggregator cases cover the forward gate (partial required arguments forwarded, empty payload skipped, hallucinated tool name skipped, loop guard applied to forwarded calls) and the `explanation` fill (single-file, batch via the first replacement path, neutral fallback when no path is declared, no fill when a core field is also missing). Identical-call limit: aggregator replay cases (fifth call dropped, fourth allowed, same-tool cycle between two files, reset on another tool, reset on typed user text, `cache_control` part ignored), `detectToolCallHistoryLoop` limit cases (configured limit, `0` disables, single call with limit 1, same-tool cycle, resets), a provider case where the fifth `read_file` across agent steps is dropped and the retry carries the `tool_call_loop` nudge, and the intervening-user-message case now replays four prior reads. In-stream guard tests moved to the new off-by-one-free counts. Truncation: aggregator cases (cut-off edit skipped as `truncated`, complete JSON after a cut-short stream still runs, malformed finished JSON still repaired), the `truncated` retry text, and a provider case where an edit cut by a dropped stream is not run and the retry asks for it again. Loop notice: a provider case where every auto-continue repeats the dropped `read_file` and the turn ends with the notice. `turn-report` fixture uses `truncated` instead of `duplicate`. Retired models: `chat-provider.info.test.ts` covers a 410 that is skipped on the next turn without a request, notified once, and hidden from the picker, plus a 404 that is retried; the catalog, capability-matrix, model-card, model-profile, reasoning-default, config, and provider fallback tests moved from Super to Lightning / Ultra. Reasoning-only: `attempt-retry.test.ts` covers the retry, the one-per-turn cap, a disabled or spent budget, a dropped stream, and a visible answer; provider cases cover recovery on the retry and the empty turn after a second reasoning-only reply.

## [1.3.0] - 2026-09-29

### Added

- **Declared context window (`src/models/discovery.ts`, `src/provider/fallback-orchestrator.ts`, `src/provider/chat-provider.ts`).** `mapToChatInformation` sets `maxContextWindowTokens` to the catalog `contextWindow`. The field comes from the proposed `chatProvider` API, but VS Code 1.139.1 forwards it in `$provideLanguageModelChatInfo` without a proposal check; `getModelContextWindowTotal` uses it for the model picker card, the picker hover, and the chat context-usage widget. Without it those surfaces showed `maxInputTokens + maxOutputTokens`, which excludes the safety margin. `maxInputTokens` is unchanged. `buildFallbackModelInfo` overwrites the field so a failover hop does not inherit the source model's window, and `fallbackContextWindow` prefers a declared positive `maxContextWindowTokens` over rebuilding the window from input and output budgets. The Manage Models list still sums input and output in 1.139.1.
- **Context Size picker option (`src/models/discovery.ts`, `src/provider/request-builder.ts`).** `buildContextSizeProperty` adds a `contextSize` property to `configurationSchema` (type `number`, group `tokens`) with the `CONTEXT_SIZE_TIERS` values (128000, 256000, 512000) that are below the model's `maxInputTokens`, plus `maxInputTokens` itself as the default. Models without a smaller tier (Muse Glimmer) get no option. This follows Copilot's own `contextSize` convention in 1.139.1: `applyContextSizeOverride` clamps the agent prompt budget to `ChatRequest.modelConfiguration.contextSize`, and `resolveContextWindowInputTokens` uses the same value for the context-usage widget. `resolveContextSizeLimit` reads `options.modelConfiguration.contextSize`, and `prepareRequest` caps the input budget with it, so non-Copilot `vscode.lm` callers get the same limit. A value at or above `maxInputTokens`, or a non-finite or non-positive value, leaves the budget unchanged. Labels use `formatContextSizeLabel`, which rounds the same way as Copilot's `formatTokenCount`.
- **Text-embedded JSON tool calls (`src/tools/json-tool-scanner.ts`, `src/tools/embedded-parser.ts`, `src/provider/stream-pump.ts`).** `scanJsonToolConstruct` and `findBestMatchingTool` recover a tool call from a standalone JSON object, an OpenAI-style payload, an array, or a fenced ` ```json ` block in `delta.content` when no native tool part arrives. `findJsonConstructStart` holds an unclosed JSON value, so a nested tool-shaped object inside an open non-tool wrapper is not executed. At stream end, `parseTextEmbeddedToolCalls(..., { atStreamEnd: true })` commits a balanced fenced tool call whose closing fence never arrived. Ordinary JSON stays chat text. Resolves #15.
- **Inter-turn breaker trip details (`src/provider/loop-breaker.ts`).** `injectBreaker` and `injectBreakerEscalation` debug events now carry `model`, `detector` (`preamble` or `toolCallLoop`), `trippedLine` (the repeated normalized preamble or the canonical tool-call key), and an `escalate` flag, so inter-turn loop audits no longer require inferring the loop from attempt outcomes. The human-readable `outputLog` line names the detector as well.

### Changed

- **Longer HTTP 503 retry pauses (`src/shared/constants.ts`, `src/shared/cancellation.ts`, `src/api/client.ts`, `src/provider/turn-executor.ts`, `src/provider/chat-provider.ts`).** `UNAVAILABLE_RETRY_MULTIPLIER` is 3. `exponentialRetryDelayMs` scales the in-stream transient pause (1s, 2s, 4s, cap 5s becomes 3s, 6s, 12s, cap 15s) and the failover-chain restart pause (first wait 2s becomes 6s, cap 10s becomes 30s) when `NvidiaApiError.status === 503`. `calculateRetryDelay` uses the same multiplier for an HTTP 503 (base 1s becomes 3s, cap 30s becomes 90s) and still honors `Retry-After`. 429, 502, 504, 529, and network delays stay on the short schedule.
- **Nemotron tool sampling (`src/models/adapters/nemotron.ts`, `src/provider/request-builder.ts`).** `toolTemperature` is `0.6` on Nemotron family and Nemotron adapters. `parallel_tool_calls` is sent only when an adapter or model option sets it, so a normal Nemotron tool turn omits the field.
- **Reasoning mode automap (`src/models/adapters/base.ts`, `deepseek.ts`, `glm.ts`, `nemotron-super.ts`, `nemotron-lightning.ts`, `src/provider/request-builder.ts`).** `resolveReasoningMode` maps an unsupported mode such as `on` or `auto` onto the closest supported mode. GLM `none` and `medium` resolve to `low`; `on` and `auto` resolve to `high`.
- **Read line span (`src/shared/constants.ts`).** `MAX_REPAIRED_LINE_SPAN` is `2000`, so an omitted read range fills `startLine = 1` and `endLine = start + 1999`.
- **Calmer nudges (`src/provider/loop-breaker.ts`, `src/tools/invalid-call-messages.ts`).** In-turn, history, and escalation breaker text no longer starts with "hey you got stuck". Invalid-tool retries no longer say "Retry NOW". Markers `[NIM_LOOP_BREAKER]` and `[NIM_LOOP_BREAKER_GO]` are unchanged.
- **Model-card alignment for reasoning enums (`src/models/adapters/kimi.ts`, `src/models/adapters/muse-glimmer.ts`).** Checked against the NIM API reference (`docs.api.nvidia.com/nim/reference/<model>-infer`, 2026-09-29). Kimi K3 modes are `low|high|max` (the endpoint enum; the card says thinking is always on), so `none` resolves to `low`. Muse Glimmer modes are the endpoint enum `none|minimal|low|medium|high|max`; `xhigh` from the model card is not accepted by the endpoint and resolves to `max`.
- **Per-model sampling bounds (`src/models/adapters/base.ts`, `src/provider/request-builder.ts`).** `NvidiaModelRequestProfile` gains `topPSupported` and `maxTemperature`. `DEFAULT_MAX_TEMPERATURE` is `1.0`, the cap in every published curated-model reference (DeepSeek V4.1 Flash has no reference page), and replaces the former `0..2` clamp. `KimiAdapter.topPSupported = false` because the reference fixes `top_p` for Kimi K3, so `prepareRequest` skips `top_p` from every source. The calibrated Nemotron `toolTemperature` of `0.6` is kept on purpose against the card's `1.0`: it holds back tool-call loops.
- **No `force_nonempty_content` for Nemotron (`src/models/adapters/nemotron.ts`).** The Super and Ultra cards suggest `chat_template_kwargs.force_nonempty_content: true` for coding agents, but it is deliberately not sent. On hosted NIM streaming it stops the endpoint from splitting reasoning out: `reasoning_content` stays empty and the trace plus a literal `</think>` arrive in `content`, because the chat template prefills `<think>
` and no opening tag reaches the client (probed on Super and Ultra, 2026-09-29, with and without tools; without the flag both return separate `reasoning_content`). A test pins that no Nemotron model sends it. `turn-report.ts` records `medium_effort` and reports it as `medium`.
- **DeepSeek V4.1 Flash output limit (`src/models/catalog.ts`, `src/shared/constants.ts`, `docs/models.md`).** `maxOutputTokens` is `262144`, the `max_tokens` default on the NIM reference (`/nim/reference/nvidia-deepseek-v4_1-flash-infer`, range 1 to 1048576) and the card's "at least 256K" recommendation (was `131072`). `mapToChatInformation` now reports `maxInputTokens` 775946 (was 907018), so Copilot's prompt budget and the full Context Size tier shrink accordingly; `maxContextWindowTokens` stays 1048576. `MODELS_CACHE_VERSION` is `22`. The reference documents no reasoning parameters, so the `chat_template_kwargs` format is unchanged.
- **Reasoning on by default (`package.json`, `src/shared/config.ts`, `src/models/adapters/base.ts`, `src/models/adapters/nemotron-lightning.ts`, `docs/configuration.md`, `docs/models.md`, `README.md`).** `nvidia-nim.reasoning.mode` and `DEFAULT_REASONING_CONFIG.mode` default to `high`. `ReasoningConfig.explicit` is true when `inspect("reasoning.mode")` reports a value at any scope. `resolveDefaultReasoningMode(adapter, reasoning)` returns the adapter's `defaultReasoningMode` while the setting is not explicit, otherwise `resolveReasoningMode(setting, modes)`. `NemotronLightningAdapter.defaultReasoningMode` is `medium` (reasoning budget 0.5 × `max_tokens`, 16384 of 32768, NVIDIA's default budget).

### Fixed

- **Nemotron 3 Super and Ultra output cap (`src/models/catalog.ts`, `src/shared/constants.ts`).** `maxOutputTokens` is `32768`, the documented `max_tokens` maximum on both references (was `65536`). `npm run sync:manifest` bumped `MODELS_CACHE_VERSION` to `21` so cached normalized entries refresh.
- **Nemotron 3 Ultra reasoning format (`src/models/adapters/nemotron.ts`).** `NemotronAdapter` now extends `NemotronFamilyAdapter` and writes `chat_template_kwargs` the way the NVIDIA snippets translate `reasoning_effort`: `none` → `{enable_thinking: false}`, `medium` → `{enable_thinking: true, medium_effort: true}`, `high` → `{enable_thinking: true}`. This matches Super and the snippets; it is not a behavior fix, since a hosted probe (2026-09-29) showed the former top-level `reasoning_effort` was honored too (none 0, medium 74, high 242 reasoning chars on one prompt). `reasoningParameterFormat` is `chat_template_kwargs`. The same probe accepted `max_tokens: 65536` on Super and Ultra and `reasoning_effort: "none"` and `top_p: 0.95` on Kimi K3, so the server does not enforce those; the documented values stay on purpose, including the cards' 32768 output limit for Nemotron 3 Super, Ultra, and Lightning.
- **Thinking parts in history (`src/messages/parts.ts`).** `getThinkingPartValue` also matches `instanceof` the runtime `LanguageModelThinkingPart` constructor and joins a `string[]` value (the proposed API types `value` as `string | string[]`), so preserved reasoning reaches `reasoning_content` for Kimi K3 instead of the `" "` placeholder.
- **Reasoning setting was dead (`src/models/discovery.ts`, `src/provider/request-builder.ts`, `src/extension.ts`).** VS Code 1.139.1 merges `configurationSchema` defaults into every request (`_resolveModelConfigurationWithDefaults` in `languageModels.ts`), so `modelConfiguration.reasoningMode` was always present and `prepareRequest` never reached `nvidia-nim.reasoning.mode`. The picker schema default is now `resolveDefaultReasoningMode(adapter, ConfigManager.getReasoningConfig())`, `prepareRequest` uses the same helper when no per-model value arrives, and `onDidChangeConfiguration` fires `fireModelInfoChanged({ invalidateModelCache: false })` for `nvidia-nim.reasoning` so the picker picks up the new default.
- **Internal calls run without reasoning (`src/models/adapters/index.ts`, `src/models/summarizer.ts`, `src/tools/vision.ts`).** `withReasoningOff(request)` applies the target adapter's `none` mode (the lowest effort for Kimi K3 and GLM). The summarizer (`max_tokens: 4096`) and `NimVisionClient.analyzeImage` (`max_tokens: 2000`) previously sent no reasoning fields, so the endpoint default (high or max on every curated model) applied and could spend the budget before any `content`.
- **Held content counts as stream progress (`src/messages/reasoning-router.ts`, `src/provider/stream-pump.ts`).** `ReasoningStreamRouter.hasPendingText()` reports leading content held while isolation waits for `reasoning_content`, and reasoning held for a closing fence. `runStreamAttempt` includes it in `hasPartialProgress`, so an idle timeout after fewer than 150 held characters returns the partial result for `stream_timeout` auto-continue instead of rethrowing, and `router.flush()` releases the text.
- **Tests.** Generic streaming tests that used a `kimi-*` id now use a non-reasoning model id, and the partial-content failover tests stream `reasoning_content` first, as Kimi always does. With Kimi no longer defaulting to `none`, the reasoning router holds up to 150 leading content characters until reasoning arrives.
- **Dropped streams continue instead of ending the turn (`src/api/client.ts`, `src/provider/stream-pump.ts`, `src/provider/attempt-retry.ts`, `src/provider/loop-breaker.ts`, `src/provider/attempt-loop.ts`).** `streamChatCompletion` now tracks the terminal SSE `[DONE]` sentinel and throws `StreamDroppedError` when the response body ends without it. The pump keeps the partial output and sets `streamDropped` when no `finish_reason` was seen either; a missing sentinel after a real `finish_reason` is tolerated and only logged (`missingDoneSentinel`). The evaluation gains the `stream_dropped` auto-continue reason with its own nudge, gated on reported text or reasoning, on no emitted tool call, and on the same-turn loop budget; a dropped stream with no output still goes through the empty-stream path. Addresses #15.
- **Section labels and quoted code lines (`src/provider/repetition-guard.ts`, `src/provider/stream-pump.ts`, `src/provider/attempt-loop.ts`, `src/shared/turn-report.ts`).** A normalized line of at most two words (`specific issues`, `recommendations`) only trips `lineCounter` when the copies are back to back. Blank lines do not break that run. A code-like line outside a fence (`{}`, `=>`, `?:`, `::`, or a trailing `;`) needs 8 consecutive copies, so `apiKey?: string;` quoted between sentences does not restart reasoning. Other lines still accumulate to `maxRepeatedLines`. Each trip log and the turn report include `detector`: `lineCounter`, `phrase`, `paragraph`, or `runaway`. A clean `finish_reason=stop` still retries when a real sentence loop trips, because tool turns release the held answer in one piece after the model has already stopped.
- **Reasoning repetition is looser than the visible answer (`src/provider/repetition-guard.ts`, `src/provider/stream-pump.ts`, `src/shared/cycle-detection.ts`).** The reasoning guard floors identical lines at 6 and asks `detectPhraseCycle` for a 12-word gram, so a normalized tool name such as `use the replace string in file` no longer stops the stream. `detectParagraphEcho` still trips when three paragraphs of at least 20 longer words share at least 14 of those words (Jaccard 0.62), which is the synonym-paragraph loop. Visible answers keep the 6-word gram and the configured line threshold. Runaway characters still trip in both guards. Addresses #7.
- **Tool-turn plans stay in thinking (`src/provider/stream-pump.ts`, `src/provider/tool-call-aggregator.ts`).** Embedded tool calls inside `reasoning_content` are executed and the tags are removed from the thinking part. After reasoning has started on a tool-enabled turn, later `content` is held. If that hold or the turn contains a tool call, the prose is folded into thinking instead of the chat. A turn with no tool call still releases the hold as the answer. A native call that repeats one already emitted from thinking is not executed twice.
- **Apostrophes in `isTokenInStringOrRegexLiteral` (`src/tools/xml-tool-scanner.ts`).** A letter-apostrophe-letter sequence is a contraction only for a closed English suffix (`s`, `t`, `ll`, `re`, `ve`, `d`, `m`). `return'hello <tool_call>'` stays a string. Plural possessives such as `users'` do not hide the following tool call.

### Removed

- **Adapter system prompts (`src/models/adapters/*`).** `toolSystemMessage` and `VISIBLE_REPLY_HYGIENE_MESSAGE` are gone. `getProfile` returns `extraSystemMessages: []`.
- **Sampling penalties (`package.json`, `src/types.ts`, `src/shared/config.ts`, `src/provider/request-builder.ts`, `src/shared/turn-report.ts`).** Removed `nvidia-nim.generation.frequencyPenalty` and `presencePenalty`, plus `frequency_penalty`, `presence_penalty`, and `repetition_penalty` from the request and turn report.

## [1.2.0] - 2026-09-22

### Added

- **DeepSeek V4.1 Flash (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `tests/model-capability-matrix.test.ts`).** Added `deepseek-ai/deepseek-v4.1-flash` to `MODEL_LIST`, synchronized configuration schemas in `package.json`, updated model probe script, and added capability matrix tests. Resolves #18.

### Changed

- **Artificial Analysis Intelligence Index v4.3.2 Updates (`README.md`, `docs/models.md`).** Updated benchmark capability scores to reflect the recalibrated Artificial Analysis Intelligence Index v4.3.2 composite across all curated models (GLM 5.3: 45, Kimi K3: 44, GLM 5.3 Flash: 42, DeepSeek V4.1 Flash: 39, Nemotron 3 Ultra 550B: 23, Muse Glimmer: 17, Nemotron 3.5 Lightning 30B: 13, Nemotron 3 Super 120B: 13).

## [1.1.2] - 2026-09-21

### Removed

- **Removed DeepSeek V4 Flash 0731 (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `src/shared/constants.ts`, `tests/*`).** Removed `deepseek-ai/deepseek-v4-flash-0731` from `MODEL_LIST` and synced manifest enums and probe scripts following its removal from NVIDIA NIM `/v1/models` endpoints. Resolves #16.

## [1.1.1] - 2026-09-18

### Added

- **Contributor and issue reporting guidelines (`CONTRIBUTING.md`, `README.md`).** Documented project scope, local development setup, testing requirements, bug reporting workflows with `saveSessionLogs` and `saveLastTurnReport`, and sponsorship links.
- **Structured GitHub issue templates (`.github/ISSUE_TEMPLATE/bug_report.yml`, `.github/ISSUE_TEMPLATE/feature_request.yml`, `.github/ISSUE_TEMPLATE/config.yml`).** Added YAML forms for bug reports with diagnostic attachment fields and feature requests for ideas or new models.

### Changed

- **Release manual documentation (`AGENTS.md`).** Added step to the Production Release Workflow requiring the `README.md` version badge to be updated in sync with `package.json`.

## [1.1.0] - 2026-09-18

### Added

- **Failover chain restart on transient server overload and network errors (`src/provider/fallback-orchestrator.ts`, `src/provider/chat-provider.ts`, `src/api/client.ts`, `package.json`, `docs/configuration.md`, `tests/fallback-orchestrator.test.ts`).** Generalized `shouldRestartTimeoutChain` into `shouldRestartFailoverChain` (retaining `shouldRestartTimeoutChain` as an alias). Chain restart eligibility now covers transient server errors (HTTP 500, 502, 503, 504), rate limit / overload conditions (HTTP 429, 529), network disconnects, and generic empty streams when no visible content was emitted. In `chat-provider.ts`, added exponential backoff pause via exported `waitForRetry` before restarting the failover chain, giving upstream NIM worker nodes time to shed queue congestion. Addresses #5, Addresses #12.
- **Autonomous Agent Window documentation and watchdog schema (`README.md`, `docs/configuration.md`, `package.json`).** Documented setup instructions for VS Code's background agent host (`chat.agentHost.byokModels.enabled: true`), recommended model pairings (GLM 5.3 and Kimi K3), and suggested watchdog timeout configurations (`firstTokenTimeoutSeconds: 120-180`, `streamIdleTimeout: 120-180`). Addresses #5, Addresses #12.
- **Automated NVIDIA NIM catalog tracker (`scripts/track-models.mjs`, `scripts/models-snapshot.json`, `.github/workflows/track-models.yml`).** Added a scheduled GitHub Actions workflow running twice daily (00:00 and 12:00 UTC) to fetch `/v1/models` without authentication, diff against `models-snapshot.json`, and open a structured GitHub Issue when new models appear or existing models are removed from NGC.
- **Cross-platform CI matrix, concurrency controls, and Node 24 actions migration (`.github/workflows/ci.yml`, `.github/workflows/track-models.yml`, `.gitattributes`).** Added OS matrix testing across `ubuntu-latest`, `windows-latest`, and `macos-latest` for test suite execution, compilation, VSIX packaging, and strict type checking. Added `cancel-in-progress: true` concurrency group and `.gitattributes` LF normalization to prevent platform-specific line ending mismatches. Upgraded `actions/checkout` and `actions/setup-node` to `v7` to use the native `node24` runner runtime ahead of the September 2026 Node 20 runner deprecation.
- **Automatic model cache invalidation (`src/models/catalog.ts`, `src/shared/constants.ts`, `scripts/sync-manifest.mjs`, `tests/model-catalog.test.ts`).** Added `getCatalogDigest()` (FNV-1a over sorted ids plus every curated field) and `MODELS_CACHE_CATALOG_DIGEST`. `scripts/sync-manifest.mjs` now records that digest and increments `MODELS_CACHE_VERSION` whenever the catalog drifts, so adding, removing, or re-configuring a curated model invalidates cached lists on existing installs. `tests/model-catalog.test.ts` asserts the recorded digest, which makes the bump enforceable: a catalog edit without running `sync:manifest` fails the suite.
- **Continuous coverage gate and scripts linting (`jest.config.js`, `.github/workflows/ci.yml`, `package.json`).** Added a global `coverageThreshold` (statements 88, branches 76, functions 92, lines 88) and a coverage-enabled test run plus a `sync:manifest:check` step on the ubuntu CI job. `npm run lint` now covers `scripts/*.mjs`, and `npm run format` covers them too.
- **Direct tests for the turn executor and overflow compaction (`tests/turn-executor.test.ts`, `tests/overflow-compactor.test.ts`).** Added direct suites for `ModelTurnExecutor.executeTurn` (completion, empty-stream retry, loop auto-continue nudge, unusable-tool-call exhaustion, overflow restart, transient-error exhaustion) and for `buildOverflowRetryRequest` (budget math, truncation flags, message conversion fallback, summarizer options). Both modules were previously only reachable through the provider integration suite.

### Fixed

- **Exponential backoff on in-stream transient retry (`src/provider/turn-executor.ts`, `tests/provider/chat-provider.stream.test.ts`).** Added backoff delay via `waitForBackoff(retryDelayMs, abortController.signal)` before continuing the transient retry loop on `isTransientStreamError` (HTTP 500, 502, 503, 504 server errors and network disconnects). Prevents rapid retry exhaustion (<5s for 3 attempts) during brief upstream NIM pod congestion or replica rescheduling, allowing server queues to recover. Resolves #14.
- **Language-agnostic narrative loop detection and recovery (`src/shared/cycle-detection.ts`, `src/provider/loop-breaker.ts`, `src/provider/attempt-retry.ts`, `src/provider/turn-executor.ts`, `tests/repetition-guard.test.ts`, `tests/attempt-retry.test.ts`).** Added `extractPrefixGram` and `detectPrefixCycle` in `src/shared/cycle-detection.ts` to detect repetitive 2-word prefix patterns across lines and sentences without hardcoded dictionaries or language-specific wordlists. Enhanced `detectHistoryLoop` in `src/provider/loop-breaker.ts` to track leading prefix N-grams across assistant turns, and removed hardcoded English constraint strings from `buildHistoryLoopBreakerContent`. Added `previousPreamblePrefixes` tracking in `AttemptRetryFacts` and `turn-executor.ts` to catch models ending unfulfilled preambles with a period (`.`). Resolves #13.
- **Context de-pollution on loop retry (`src/provider/turn-executor.ts`).** Excluded unexecuted preambles (`repetition_loop`, `hanging_colon`) from being appended to `baselineRequestBody` in `turn-executor.ts`. Prevents autoregressive in-context reinforcement of repetitive prefix patterns ("Let me...", "Давайте я...") across retry attempts. Resolves #13.
- **Expanded hanging punctuation recovery (`src/provider/attempt-retry.ts`, `tests/attempt-retry.test.ts`).** Added `hasHangingPunctuation` in `src/provider/attempt-retry.ts` to recognize colons (`:`), ellipses (`...`, `…`), and dashes (`—`, `--`) as hanging/suspended intent when no tools were emitted, triggering auto-continue action nudges. Resolves #13.
- **Strict tool execution directives in DeepSeek adapter (`src/models/adapters/deepseek.ts`).** Hardened `toolSystemMessage` in `DeepSeekAdapter` to instruct immediate tool invocation when actions are required, explicitly forbidding conversational planning and preambles in place of tool execution. Resolves #13.
- **Repetition guard stream flush and fence precision (`src/provider/stream-pump.ts`, `src/provider/repetition-guard.ts`, `tests/repetition-guard.test.ts`).** Wired `repetitionGuard.flush()` into `runStreamAttempt` at stream end so trailing fragments without a newline are properly checked for repetition. Refined `isCodeFenceMarker` to avoid entering code block mode on self-contained single-line fences, and prevented UTF-16 surrogate pair truncation in `appendVisible`. Resolves #13.
- **Divider and composite period loop false positive elimination (`src/shared/cycle-detection.ts`, `tests/repetition-guard.test.ts`).** Fixed a false positive in `detectPeriodicCycle` where code comment dividers (e.g. 75-character PEP 8 section banners `# ---...---`) and markdown table separators (`|---|---|...`) were misclassified as 2-character periodic loops (`"--"`), triggering premature stream aborts and exhausting auto-continue retries. Added primitive period validation to skip composite periods (`(pattern + pattern).indexOf(pattern, 1) < pattern.length`), expanded `RUNAWAY_DIVIDER_CHARS` to include `#`, `/`, `+`, `|`, and box-drawing characters, added `isDividerPattern` to enforce `MIN_DIVIDER_RUNAWAY_REPEATS = 120` across multi-character divider sequences, and updated unit test coverage. Resolves #13.
- **Error stack trace construction safety and macOS arm64 stack recursion guard (`src/api/errors.ts`, `src/api/client.ts`, `tests/api.test.ts`, `tests/helpers/fakes.ts`).** Replaced synchronous `this.stack` string inspection and mutation in `NvidiaApiError` constructor with standard `Error.captureStackTrace` to avoid triggering V8 `prepareStackTrace` stack overflow recursion (`RangeError: Maximum call stack size exceeded`) in Node 22 on macOS arm64 runners. Added `error.name === "NvidiaApiError"` fallback guards across API error classification and retry handling. Added response detail extraction guards in `readResponseDetail` and default async body handlers in `makeFetchResponse`.

### Changed

- **Turn executor attempt loop restructured (`src/provider/turn-executor.ts`, `src/provider/attempt-loop.ts`).** Extracted the ~660-line `executeTurn` body into an explicit `AttemptLoopState` plus `handleStreamFailure` (transient retry with backoff, overflow-compaction recovery) and `dispatchAttemptOutcome` (auto-continue, nudge replay, fail, finish) methods. The attempt-state factory, `StreamFailureOutcome` / `AttemptDispatch` results, and the `logAttemptTiming` / `logStreamFinished` / `logLoopAutoContinue` / `buildEmptyStreamError` helpers moved to the new `src/provider/attempt-loop.ts`. Behaviour is unchanged; the retry policy is now readable and directly testable.
- **Type-safety cleanups around VS Code shapes (`src/api/key-resolver.ts`, `src/provider/fallback-orchestrator.ts`, `src/provider/chat-provider.ts`, `src/messages/parts.ts`, `src/messages/token-estimate.ts`).** Added `readModelKeyBinding` / `copyModelKeyBinding` so fallback descriptors no longer reach into a property bag through `as unknown as`, and widened the shape-sniffing helpers in `parts.ts` / `token-estimate.ts` to `unknown` (VS Code declares `LanguageModelChatRequestMessage.content` as `readonly unknown[]`), which removed the remaining cast in `provideTokenCount`.
- **Duplication removed on the streaming and tool-repair paths (`src/messages/token-estimate.ts`, `src/messages/reasoning-router.ts`, `src/tools/argument-repair.ts`).** Single-sourced the image size-to-token heuristic as `imageTokensForBytes`, collapsed a duplicated orphaned-close-tag branch in the reasoning router onto `emitAnswerOrSplitCloseTag`, and lifted the alias tables and nested-`arguments` unwrapping out of `repairToolArguments` into `applyRequiredAliases` / `unwrapNestedArguments`.
- **`scripts/sync-manifest.mjs` reads the compiled catalog (`scripts/sync-manifest.mjs`, `package.json`).** Replaced regex-scraping of `catalog.ts` with a `require` of `out/models/catalog.js` (so `npm run sync:manifest` compiles first; `sync:manifest:check` runs after the CI compile step). Writes preserve the target file's line endings so a CRLF checkout cannot defeat `--check`, and the script fails closed when the compiled catalog is older than `src/models/catalog.ts` instead of comparing against a stale build.
- **Table-driven catalog normalization tests (`tests/model-catalog.test.ts`).** Replaced six per-model mirror rows with an `it.each(MODEL_LIST)` invariant asserting that normalization round-trips every catalog entry, including models added later.

## [1.0.1] - 2026-09-16

### Fixed

- **API key binding preservation on groupless resolution (`src/provider/chat-provider.ts`, `tests/provider/chat-provider.info.test.ts`).** Removed `clearRuntimeBindings()` and `_resolutionKeyFingerprintsByGroup.clear()` calls from groupless resolution cycles (`!hasProviderGroup`) in `prepareLanguageModelChatModels`. VS Code triggers rapid groupless queries in the background to inspect provider capabilities; clearing runtime bindings caused race conditions where active Copilot agent turns intermittently failed with `ApiErrorKind.NOT_CONFIGURED` ("API key is not configured"). Addresses #12.
- **Fallback key resolution resilience (`src/provider/chat-provider.ts`, `src/api/key-resolver.ts`, `tests/api-key-resolver.test.ts`).** Added fallback to `apiKeyResolver.resolveForTool()` in `ensureApiKey` and fallback orchestrator resolution paths before popping user prompts or failing closed. In `NvidiaApiKeyResolver.resolveForModel`, added automatic resolution to the unique active runtime key when a model reference lacks an explicit binding marker. Addresses #12.
- **Runtime key binding propagation across fallback hops (`src/provider/fallback-orchestrator.ts`, `tests/fallback-orchestrator.test.ts`).** Explicitly propagated the non-enumerable `__nvidiaNimRuntimeKeyBinding` property onto cloned model descriptors in `buildFallbackModelInfo`, preventing failover candidates from losing their runtime credential bindings. Addresses #12.

## [1.0.0] - 2026-09-16

### Added

- **Model cache invalidated (`src/shared/constants.ts`).** Bumped `MODELS_CACHE_VERSION=17` to automatically refresh cached model catalogs and picker entries across VS Code instances for GLM 5.3.
- **GLM 5.3 model catalog entry (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `tests/model-capability-matrix.test.ts`, `tests/model-catalog.test.ts`, `docs/*`).** Added `z-ai/glm-5.3` with 1,048,576 token context window, 65,536 max output tokens, native-and-text tool calling protocol, and `reasoning_effort` modes (`low`, `high`, `max`) mapped via `GlmAdapter`. Synced fallback model, priority list, and summarization model enums in `package.json`.
- **Disable fallback on first token / TTFT timeout (`src/shared/config.ts`, `src/provider/fallback-orchestrator.ts`, `src/api/errors.ts`, `src/api/client.ts`, `src/shared/turn-report.ts`, `package.json`, `docs/configuration.md`).** Added `nvidia-nim.fallback.onFirstTokenTimeout` (default `true`). When set to `false`, timeouts occurring before the first token is received (long TTFT or initial connection prefill) do not trigger failover to secondary models in `isFallbackEligibleError` and `shouldRestartTimeoutChain`. Addresses #12.
- **Failover chain restart after timeout exhaustion (`src/provider/fallback-orchestrator.ts`, `src/provider/chat-provider.ts`, `src/shared/config.ts`, `package.json`).** Added `nvidia-nim.fallback.maxChainRestarts` (default 2, clamp 0–5). When every candidate times out with no visible content, the hop loop resets `triedModelIds`/`depth` and retries from the original picker model, granting a fresh fetch-budget floor per restart. Addresses #12.

### Changed

- **Expanded timeout limits to 3600s (`src/shared/constants.ts`, `src/shared/config.ts`, `package.json`, `docs/configuration.md`, `tests/config.test.ts`).** Increased upper boundary of `nvidia-nim.fallback.firstTokenTimeoutSeconds` and `nvidia-nim.network.streamIdleTimeout` from 600s to 3600s (1 hour), and updated `STREAM_IDLE_TIMEOUT_MAX_MS` to 3,600,000 ms. Addresses #12.

### Fixed

- **Keep-going on mid-stream stall after partial output (`src/provider/stream-pump.ts`, `src/provider/attempt-retry.ts`, `src/provider/loop-breaker.ts`, `src/provider/turn-executor.ts`).** `runStreamAttempt` now returns `timedOut: true` with the accumulated partial instead of throwing `STREAM_TIMEOUT` once any content, reasoning, or tool call was observed. `evaluateAttemptRetry` treats `stream_timeout` as a loop auto-continue (nudge `[NIM_LOOP_BREAKER] … stalled`) unless a tool call was already emitted to Copilot. Turns with auto-continue disabled keep the partial answer instead of aborting. Addresses #12.
- **Runaway character and periodic cycle detection (`src/shared/cycle-detection.ts`, `src/provider/repetition-guard.ts`, `tests/repetition-guard.test.ts`).** Added `detectCharacterRunaway` (catching 30+ consecutive identical non-divider characters or 80+ divider characters) and `detectPeriodicCycle` (detecting short periodic patterns of period 1..32) to prevent unspaced punctuation loops (e.g. `!{30,}`) from bypassing line normalization and word-gram detection. Addresses #12.
- **Reasoning stream repetition guard (`src/provider/stream-pump.ts`, `src/provider/attempt-retry.ts`, `tests/provider/chat-provider.stream.test.ts`, `tests/attempt-retry.test.ts`).** Connected reasoning streams to a dedicated `RepetitionGuard` instance in `runStreamAttempt`. Runaway repetition loops inside `reasoning_content` now halt stream consumption immediately, suppress further thinking parts to VS Code, and trigger auto-continue or graceful termination rather than stalling the UI behind "Analyzing" until the idle timeout. Addresses #12.
- **Cross-turn loop breaker escalation (`src/provider/loop-breaker.ts`, `tests/loop-breaker.test.ts`).** Tracked injected loop signatures across turns in `recentInjectedLoops` (`BoundedMap`) so persistent agent loops across multiple `provideLanguageModelChatResponse` invocations automatically escalate to `HISTORY_LOOP_ESCALATION_NUDGE` on subsequent turns and terminate injection after escalation rather than repeating soft nudges indefinitely. Addresses #12.
- **Stream idle timeout inflation on large context models (`src/api/client.ts`, `tests/api.test.ts`).** Removed `options.maxOutputTokens / 10 * 1000` adaptive idle timeout calculation that inflated `idleTimeoutMs` up to `STREAM_IDLE_TIMEOUT_MAX_MS` (10 minutes) on models with large output budgets. `idleTimeoutMs` now strictly honors `configuredIdleTimeoutMs` clamped to bounds (15..3600s), enabling timely failovers when an upstream stream stalls. Addresses #12.
- **Initial stream HTTP connection deadline (`src/api/client.ts`, `tests/api.test.ts`).** Wrapped `fetchWithRetry` in `streamChatCompletion` with `withRequestTimeout` using `initialConnectionTimeoutMs` (derived from `idleTimeoutMs` and `firstTokenTimeoutMs`), and refactored `withRequestTimeout` to use `setTimeout` and `AbortController` with explicit cleanup instead of uncancelable `AbortSignal.timeout` and native `AbortSignal.any`. Wrapped connection attempts with `classifyApiError` so connection timeouts surface as classified `NvidiaApiError` instances (`kind: "timeout"`), ensuring `isFallbackEligibleError` properly triggers model failovers instead of aborting the turn. Addresses #12.
- **Unclamped first token timeout in stream reader (`src/api/client.ts`, `tests/api.test.ts`).** Removed `Math.min(idleTimeoutMs, firstTokenTimeoutMs)` clamp in `streamChatCompletion`'s `readWithTimeout()`. When `firstTokenTimeoutMs` is configured, the initial chunk timeout now honors `firstTokenTimeoutMs` directly, allowing prompt prefill time to exceed inter-chunk `idleTimeoutMs` on large context prompts (e.g. 100k tokens). Corrected `isFirstTokenTimeout` calculation to check `firstTokenTimeoutMs > 0` directly. Addresses #12.
- **Complete session log diagnostic settings export (`src/shared/turn-report.ts`, `tests/turn-report.test.ts`).** Added `streamIdleTimeout`, `maxHttpRetries`, `maxEmptyStreamRetries`, `maxTotalFetchAttempts`, `firstTokenTimeoutSeconds`, and `maxChainRestarts` to `formatSessionLogsPayload()` so session dumps capture the full network and timeout configuration. Addresses #12.
- **Sanitize failover notice banners in message history and loop breaker (`src/messages/converter.ts`, `src/provider/loop-breaker.ts`, `tests/utils.test.ts`, `tests/loop-breaker.test.ts`).** Added `stripFallbackNotices` to sanitize assistant messages during `convertMessages` and `extractAssistantFirstLine`. Prevents few-shot in-context learning where models mimic in-chat fallback callout banners (`> ⚡ **NVIDIA NIM Fallback:**`) across subsequent turns, and prevents false-positive inter-turn repetition loop detections. Addresses #12.

### Removed

- **Removed legacy reasoning settings (`package.json`, `src/shared/config.ts`, `tests/config.test.ts`).** Removed deprecated legacy schema definitions `nvidia-nim.reasoningMode` and `nvidia-nim.showReasoning` and fallback property reads in `ConfigManager.getReasoningConfig()`.
- **Removed non-functional `reasoning.showInChat` and dead tool toggles (`package.json`, `src/shared/config.ts`, `src/shared/proposed-apis.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`, `src/provider/attempt-retry.ts`, `src/tools/argument-repair.ts`, `docs/*`, `tests/*`).** Removed `nvidia-nim.reasoning.showInChat` (superseded by native `LanguageModelThinkingPart`), simplified `emitThinkingPart()`, and removed dead toggles `nvidia-nim.tools.autoRepairArguments` and `nvidia-nim.tools.autoRetryInvalidCalls` so tool argument repairing and invalid call retry prompting are always active.
- **Removed redundant fallback trigger settings and repetition penalty (`package.json`, `src/shared/config.ts`, `src/provider/fallback-orchestrator.ts`, `src/provider/request-builder.ts`, `src/shared/turn-report.ts`, `docs/*`, `tests/*`).** Removed `nvidia-nim.fallback.onRateLimit`, `nvidia-nim.fallback.onModelUnavailable`, and `nvidia-nim.fallback.onEmptyStream` (rate limits, 404/410 model availability, and empty streams are now unconditionally eligible in `isFallbackEligibleError` when `fallback.enabled` is true). Removed `nvidia-nim.generation.repetitionPenalty` from configuration schema and request builder to keep penalty controls aligned with OpenAI standards (`frequencyPenalty`, `presencePenalty`).
- **Removed redundant auto-continue, duplicate read suppression, auto-compact, and timing settings (`package.json`, `src/shared/config.ts`, `src/provider/attempt-retry.ts`, `src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`, `src/tools/canonical-key.ts`, `src/shared/turn-report.ts`, `docs/*`, `tests/*`).** Removed `nvidia-nim.generation.autoContinueOnLoop` (auto-continue gating consolidated directly into `maxLoopContinues: 0`), removed `nvidia-nim.tools.suppressDuplicateReads` (duplicate read suppression is now an unconditional invariant in `isDuplicateSuppressionEnabled`), removed `nvidia-nim.context.autoCompactOnOverflow` (context compaction on HTTP 400 overflow is now always active in `turn-executor.ts`), and removed unused phantom setting `nvidia-nim.developer.logTimingBreakdowns`.
- **Removed deprecated model `deepseek-ai/deepseek-v4-pro-0813` (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`, `tests/model-capability-matrix.test.ts`).** Removed `deepseek-ai/deepseek-v4-pro-0813` from `MODEL_LIST`, configuration schemas/enums in `package.json`, model probe script, and test capability matrix following upstream discontinuation on NVIDIA NIM `/v1/models`.

## [0.11.1] - 2026-09-13

### Added

- **Configurable connection attempt budget (`src/shared/config.ts`, `src/shared/fetch-attempt-budget.ts`, `package.json`, `docs/configuration.md`).** Added `nvidia-nim.network.maxTotalFetchAttempts` (default 6, clamp 2–30) to replace hardcoded `MAX_TOTAL_FETCH_ATTEMPTS` constant in `provideLanguageModelChatResponse`. Added `ensureMinimum(min: number)` to `FetchAttemptBudget` ensuring failover hops are allocated fresh connection attempts regardless of primary model exhaustion.

### Fixed

- **Failover starvation on primary model retry exhaustion (`src/provider/chat-provider.ts`).** Moved `isFallbackEligibleError` check ahead of `fetchBudget.exhausted` in failover loop and called `fetchBudget.ensureMinimum(MAX_FETCH_ATTEMPTS_PER_STREAM)` upon hopping to fallback candidate. Prevents primary model retry/timeout burn from preemptively aborting before fallback execution. Resolves #7.
- **Duplicate tool suppression scoping (`src/tools/canonical-key.ts`).** Restricted `isDuplicateSuppressionEnabled` to `isReadTool(toolName)` instead of broad negation (`!isTerminal && !isEdit && !isDir`). Fixes non-file diagnostic tools (such as `get_errors`) being incorrectly suppressed as duplicates. Resolves #7.
- **Invalid tool call retry limit (`src/provider/turn-executor.ts`).** Capped `MAX_INVALID_TOOL_RETRIES` to `Math.min(2, MAX_EMPTY_STREAM_RETRIES)` so malformed tool calls trigger fallback failover rather than burning remaining stream attempts.
- **Live reasoning stream emission (`src/provider/stream-pump.ts`).** Removed `pendingThinking` buffering that withheld `reasoning_content` deltas until the arrival of the first visible text token or tool call. Reasoning is now streamed immediately via `emitThinkingPart`, resolving long perceived freezes during deep thinking phases (e.g. Turn #2 with GLM 5.3 Flash).

## [0.11.0] - 2026-09-12

### Added

- **GLM 5.3 Flash adapter and catalog entry (`src/models/catalog.ts`, `src/models/adapters/glm.ts`, `src/models/adapters/index.ts`, `package.json`, `scripts/nim-models-probe.mjs`).** Added `z-ai/glm-5.3-flash` with 1,048,576 token context window, 131,072 max output tokens, vision support, and native-and-text tool call protocol. Implemented `GlmAdapter` supporting `reasoning_effort` modes `["low", "high", "max"]` where `low` (and fallback `none`) routes zero-thinking output and `isContentOnlyMode` unblocks immediate text streaming. Disabled frequency and presence penalty forwarding (`supportsFrequencyPenalty = false`, `supportsPresencePenalty = false`) to eliminate associative drift. Updated fallback and summarization model enums in `package.json`.
- **Documentation updates (`README.md`, `docs/models.md`).** Documented verified Artificial Analysis Intelligence Index score (42) for GLM 5.3 Flash and ranked model by capability.

### Fixed

- **Debug launch configuration (`.vscode/launch.json`).** Removed `--enable-proposed-api` argument that prevented Extension Development Host from launching.

## [0.10.3] - 2026-09-12

### Added

- **Loop budgets are settings (`src/shared/config.ts`, `package.json`).** `nvidia-nim.generation.maxLoopContinues` (default 2, clamp 0–8) replaces the hardcoded same-turn auto-continue budget. `nvidia-nim.tools.maxConsecutiveIdenticalCalls` (default 3, clamp 0–20, 0 disables) replaces the in-stream identical tool-call cap. History-loop window/minRepeats stay internal.

### Fixed

- **Phrase-cycle guard scans a trailing visible window (`src/provider/repetition-guard.ts`, `src/shared/cycle-detection.ts`).** Live detection previously ran `detectPhraseCycle` only on `pendingLine` or a single completed line, so Super 120B planning loops with newlines (`cycleHint: true`, `repetitionTripped: false`) finished as `stop` with no auto-continue. Completed non-fence lines now feed the same `CYCLE_SCAN_CHARS` window as turn-report `cycleHint`. Addresses the 2026-09-12 Super 120B session.

- **Loop stop no longer aborts the Copilot turn (`src/provider/loop-breaker.ts`, `src/provider/turn-executor.ts`, `src/provider/fallback-orchestrator.ts`, `src/provider/attempt-retry.ts`).** v0.10.2 threw `empty_stream` (`history_loop` / `tool_call_loop`) and failsover on in-stream repeated tool calls, which killed Agent Mode instead of continuing. The in-stream identical-call cap remains; if tools already went out the attempt completes so Copilot can run them. If nothing was emitted, `tool_call_loop` auto-continues with a breaker nudge. Same-turn loop auto-continue uses `generation.maxLoopContinues` and is no longer gated to attempt 0, so a hanging colon after an empty-stream retry still nudges. Inter-turn loops inject a breaker, then one `[NIM_LOOP_BREAKER_GO]` escalation if still looping; they never abort. `tool_call_loop` is not fallback-eligible. Addresses the v0.10.2 reopen of #7.

## [0.10.2] - 2026-09-11

### Removed

- **MiniMax M3 (`src/models/catalog.ts`, `src/models/adapters/`, `package.json`).** Removed after NVIDIA removed the model from the NIM catalog, including its adapter, probe entry, settings enums, and active documentation. Vision fallback remains Muse Glimmer, with Kimi K3 as the other curated vision model.

### Changed

- **Artificial Analysis Intelligence Index v4.3 Updates (`README.md`, `docs/models.md`).** Updated benchmark capability scores to reflect the recalibrated Artificial Analysis Intelligence Index v4.3 composite across all curated models (Kimi K3: 44, DeepSeek V4 Pro 0813: 36, DeepSeek V4 Flash 0731: 35, MiniMax M3: 30, Nemotron 3 Ultra 550B: 23, Muse Glimmer: 18, Nemotron 3 Super 120B: 14, Nemotron 3.5 Lightning 30B: 14).

### Fixed

- **Tool-loop hard stops (`src/provider/tool-call-aggregator.ts`, `src/provider/stream-pump.ts`, `src/provider/loop-breaker.ts`, `src/provider/turn-executor.ts`).** Repeated canonical tool calls are capped within one stream; four repeated historical tool calls or preambles stop before another request after the one-shot breaker nudge and surface as structured `empty_stream` errors. A fallback is blocked when the failing stream already emitted tool calls; a history loop is terminal for the current transcript.

## [0.10.1] - 2026-09-05

### Fixed

- **Final retryable HTTP body (`src/api/client.ts`).** `fetchWithRetry` no longer `discardResponseBody`s the last 429/502/503/504/529; it throws `classifyResponseError(response)` so `Details:` and overflow heuristics see the payload.
- **Stream timeout kind (`src/api/client.ts`).** `StreamTimeoutError.timeoutKind` replaces `error.message.includes("first token timeout")`.
- **Summarizer text parts (`src/models/summarizer.ts`).** `{ type: "text", text }` maps to `part.text`; images stay omitted. Vision histories no longer compact as JSON.stringify blobs.
- **Empty curated cache (`src/models/discovery.ts`).** `hasNormalizedModelsCache` and the in-memory fingerprint map require `length > 0`. `[].every(...)` is no longer a warm hit.
- **Index-less native tool calls (`src/provider/tool-call-aggregator.ts`).** Monotonic anonymous index instead of `toolCallBuffers.size`; early-emit and flush share `tryCompleteToolCall`.
- **Overflow snapshot (`src/provider/overflow-compactor.ts`, `turn-executor.ts`).** `safetyMarginPercent` is required on compaction. `calculateSafetyMargin` no longer live-reads config when omitted (defaults to `DEFAULT_CONTEXT_CONFIG.safetyMarginPercent`). Failover `buildFallbackModelInfo` takes the hop snapshot. Overflow toast moved to `chat-provider` via `onOverflowCompaction`.
- **Model adapter default temperature and top_p (`src/models/adapters/base.ts`, `deepseek.ts`, `kimi.ts`, `minimax.ts`, `muse-glimmer.ts`, `nemotron.ts`, `index.ts`).** `DEFAULT_TEMPERATURE` set to `1.0` (was `0.7`), `DEFAULT_TOP_P` set to `0.95`. `BaseModelAdapter` centralizes standard defaults (`defaultTemperature: 1.0`, `toolTemperature: 1.0`, `defaultTopP: 0.95`), dropping redundant subclass overrides across DeepSeek, Kimi, MiniMax, Nemotron, Muse Glimmer, and DefaultAdapter. Aligns request parameters with official build.nvidia.com model cards and eliminates greedy decoding deadlocks on tool preambles. Addresses #7.

### Changed

- **Retry policy module (`src/provider/attempt-retry.ts`).** `evaluateAttemptRetry` is the single classifier; `executeTurn` switches on `retryReason`. Overflow restarts a `while` session (no labeled `continue`). Loop nudges live in `loop-breaker.ts`. `turn-executor.ts` is back under 1k lines.
- **Catalog is the number source (`src/models/catalog.ts`).** `normalizeNvidiaModel` reads display/limits/tools/vision from `MODEL_LIST` only. Residual `pickerStatus` field and discovery "Unavailable" subtitle removed.
- **Adapter contract (`src/models/adapters/base.ts`).** `getCapabilityContract().reasoningRouting` uses `isReasoningIsolationExpected`. `ensureChatTemplateKwargs` shared by DeepSeek/MiniMax/Super/Lightning. Ultra extends `ReasoningEffortAdapter`. Stream pump honors `toolCallProtocol !== "native-only"`.
- **Request builder (`src/provider/request-builder.ts`).** One compact step (preflight vs hard-limit via `allowTruncation`). Sampling via `assignClamped`. Unsupported reasoning mode `outputLog`s before coercing to `"none"`.
- **Layering.** `refreshModelsFromApi` takes `onModelsRefreshed` instead of `NimChatModelProvider`. Shared `createAbortError` in `cancellation.ts`. Embedded parser trailing-prefix uses `tag-scan` (case-sensitive). `createStructuredError(kind: ApiErrorKind)`. `NimContentPart` is a discriminated union. Non-object tool schemas omit `parameters`.

## [0.10.0] - 2026-09-04

### Fixed

- **Recoverable errors no longer land in chat (`src/provider/stream-pump.ts`, `src/provider/turn-executor.ts`, `src/provider/fallback-orchestrator.ts`).** Dropped `REPETITION_STOP_NOTICE` / `OUTPUT_TRUNCATED_NOTICE` / `CONTENT_FILTER_NOTICE` from `progress.report`. Repetition / hanging-colon / truncation / partial `content_filter` (no tool call) auto-continue only when `generation.autoContinueOnLoop` is on; when it is off the stream stops without a transcript notice. Known invalid tool calls share `maxInvalidToolRetries` with unknown tools and throw `empty_stream` with `operation: "invalid_tool_call"` after that budget (failover label **Invalid tool call**). The same throw runs if the invalid-tool retry nudge cannot fit the context budget. `autoContinueOnLoop` description no longer promises a `Stopped early` chat notice.
- **`read_file` line-range defaulting vs Copilot host rejection (`src/tools/argument-repair.ts`, `src/tools/tool-schema.ts`, `src/provider/tool-call-aggregator.ts`).** `fillReadToolLineRanges` now defaults numeric `startLine`/`endLine` (and schema aliases such as `StartLine`/`EndLine`/`start_line`) whenever those keys are declared in properties or `required`, not only when they are marked required. Generic `start`/`end` and non-numeric fields are left alone so MCP `read_*` cursors are not clobbered. Native stream repair passes the per-turn `ToolsConfig` snapshot (same as the text-embedded path). Copilot's `read_file` often lists the range as optional JSON Schema then rejects the call at execution (`missing startLine, endLine`). Skip metadata now uses `missingRequiredToolArguments` so the model retry nudge lists leftover payload keys (`filePath`) rather than already-filled line fields, and that nudge stays on the next API request — it is not reported as chat text. Resolves #11.
- **Reasoning-mode remap is fail-closed (`src/provider/request-builder.ts`).** An unsupported global or per-model `reasoningMode` now falls back to `"none"` (reasoning disabled) instead of silently picking the adapter's first effort mode. Previously `medium` on Kimi meant `low` with no signal to the user. Stream tests that relied on the remap (`reasoningMode: "on"` on DeepSeek) now use the valid `"high"`; a new test pins the disabled-on-mismatch behavior.
- **Shared tag scanner (`src/messages/tag-scan.ts`).** `findEarliestIndex` / `findTrailingPartialStart(Any)` / `splitOnTag` replace the duplicated case-insensitive search in `think-filter.ts` and `reasoning-router.ts`; the four inline before/after splits in the router use `splitOnTag`.
- **Image-token heuristic single-sourced (`src/messages/token-estimate.ts`).** `IMAGE_TOKEN_FLOOR` / `IMAGE_BYTES_PER_TOKEN` replace the three inline `Math.max(4, … / 750)` copies; `chat-provider.token-count.test.ts` asserts via the constants.
- **Manifest sync fails loudly (`scripts/sync-manifest.mjs`).** Zero parsed entries, missing `adapter` fields, missing fallback ids, or a fallback id outside `MODEL_LIST` now throw instead of writing a silently diverged manifest.
- **Nullable `fetchModels` removed (`src/api/client.ts`, `src/models/fetch-curated.ts`).** Production calls `fetchModelsOrThrow` directly; the always-true `typeof` guard is gone. Seven test suites mock the strict variant; null-path mocks became rejections.
- **Duplicate command surface (`src/extension.ts`).** `nvidia-nim.saveLastTurnReport` was bound to the same handler as `nvidia-nim.saveSessionLogs`. Both now share a `saveDiagnosticsFile` flow; the turn-report command writes `formatTurnReportsPayload()` to `nvidia-nim-turn-report-*.json` with its own empty-state warning.

### Changed

- **Attempt-loop restructuring (`src/provider/turn-executor.ts`).** Retry classification is now a pure `evaluateAttemptRetry` (single winning reason in branch order) instead of six interlocking boolean predicates and a nested ternary. The attempt loop is a labeled `while` with per-restart budgets; the `attempt = -1` restart hack is gone — overflow compaction re-enters the same loop, giving the compacted body a fresh attempt index and counters. The sticky `lastRetryReason` debug field is preserved.
- **Failover chain state is local (`src/provider/chat-provider.ts`, `fallback-orchestrator.ts`).** `fallbackDepth` / `triedFallbackModelIds` / `fetchAttemptBudget` are no longer smuggled on the VS Code `options` object; a `chainState` object is local to `provideLanguageModelChatResponse`. `FallbackChainOptions` and the three `read*` helpers were removed.
- **Config snapshot finished (H3).** `calculateSafetyMargin` moved from `constants.ts` to `shared/config.ts` (kills the constants → config import) and the turn path passes `safetyMarginPercent` explicitly (`prepareRequest`, `applyRequestBudget`, `calculateRequestedMaxTokens`, overflow compaction). `ToolsConfig` is threaded per turn into the tool aggregator (duplicate suppression + argument repair no longer re-read config). `showInChat` is passed per turn into the stream pump instead of being read per streamed fragment. Picker/fallback presentation still reads live config by design.
- **UI notices at the boundary (`src/provider/turn-executor.ts`, `chat-provider.ts`, `fallback-orchestrator.ts`).** The overflow-retry `showInformationMessage` moved from the compaction module to the turn executor; `reportFallbackHop` moved from the fallback helpers to chat-provider. Both helper modules are now UI-free.
- **Shared fetch block (`src/models/fetch-curated.ts`).** Discovery and background refresh share one fetch → drift report → normalize → atomic cache write helper; the duplicated block and its `typeof` guard now exist once.
- **Pairing fixpoint single-sourced (`src/messages/tool-call-pairing.ts`).** `findToolCallOwnerIndex` and `pairToolCallsAndResults` are shared by `truncateMessagesForContext` (converter) and `splitMessagesForSummarization` (summarizer).
- **History-loop detection moved (`src/provider/loop-breaker.ts`).** `detectHistoryLoop` / `detectToolCallHistoryLoop` are module functions next to the breaker that consumes them; `RepetitionGuard` is now a streaming-only, vscode-free detector, and the duplicated consecutive-run counting tail is one `countTrailingMatches` helper.
- **SSE parsing dedup (`src/api/client.ts`).** `parseSseLines`, `assertSsePartialBufferWithinLimit`, and `streamTimeoutError` replace the duplicated mid-stream/flush loops, buffer guards, and timeout message templates.
- **Message conversion dedup (`src/provider/request-builder.ts`).** `convertMessagesWithProfile` is shared by request preparation and overflow compaction; unused `PreparedRequest.safetyMargin` / `.extraSystemMessages` fields removed.
- **Parser barrel narrowed (`src/tools/parser.ts`).** Re-exports pruned to symbols actually consumed by provider code or tests; internal helpers stay module-private.
- **Isolation rule single-sourced (`src/models/adapters/base.ts`).** `isReasoningIsolationExpected` is consumed by the request builder and the capability matrix (previously the same boolean formula was duplicated).
- **Low/YAGNI sweep.** Dormant `pickerStatus` / "Unavailable" picker machinery removed from catalog and discovery; `KimiAdapter` now extends `ReasoningEffortAdapter` (drops the third `assignReasoningEffort` delegation); `config.test.ts` asserts fallback defaults via `FALLBACK_MODEL_ID` / `FALLBACK_VISION_MODEL_ID`.

- **Dead-code sweep (best-practices pass).** Removed never-set `alwaysReasons` and never-implemented `sanitizeResponseText` from the adapter contract (plus the `"always-isolated"` routing branch and `responseSanitization` from `getCapabilityContract`), the unused `parseTextEmbeddedToolCalls` adapter indirection (stream pump calls the shared parser directly), dead aggregator getters (`getEmittedToolCall`, `getRequestContext`, `getEmittedTextToolCallKeys`) replaced by a point lookup `getToolSchema(name)`, the `repetitionNoticeSent` result field, dead re-exports of `detectCycleHint` / `detectPhraseCycle` from `turn-report` and `repetition-guard`, `CONTEXT_WINDOW_SAFETY_MARGIN`, `STREAM_IDLE_TIMEOUT_MS`, `setDeveloperDebugLogging`, `invalidateDebugEnabledCache`, `errorLog`, the `getFallbackModel` string-options overload, and the production-unused `estimateMessagesTokensByCategory` / `TokenCategoryBreakdown` (VS Code walk).
- **Ghost adapters removed (`src/models/adapters/glm.ts`, `stepfun.ts`, `inkling.ts`).** No catalog entry pointed at them and `normalizeNvidiaModels` filters discovery to `MODEL_LIST`, so the family-regex fallback could never reach them in production. Concrete adapter class re-exports were dropped from `adapters/index.ts`; only `getModelAdapter` / `getModelCapabilityContract` are exported.
- **Config snapshot tightening.** The failover loop reads `NimConfig` once per hop and reuses the same snapshot for the fallback decision (`chat-provider.ts`). `prepareRequest` now requires `config` (the hidden `?? ConfigManager.getNimConfig()` fallback is gone). Discovery drops a dead `?? DEFAULT_MAX_OUTPUT_TOKENS` defense over a non-optional catalog field.
- **Shared dedup helpers.** `buildHeaders()` in `api/client.ts` (auth/JSON/UA headers were copy-pasted in `fetchModelsOrThrow`, `chatCompletion`, `streamChatCompletion`), `clamp()` in `request-builder.ts` (11 inline `Math.min/Math.max` pairs), and `isCancellation(err, token)` in `src/shared/cancellation.ts` (was re-derived in the attempt loop, the failover catch, and the stream pump).
- **Aggregator emit consolidation (`src/provider/tool-call-aggregator.ts`).** The duplicate-suppression / emit / canonical-key bookkeeping block existed three times (`tryEmitText`, mid-stream flush, `flushRemaining`); it is now one private `emitValidatedToolCall`. `vscode` import is type-only.
- **Capability matrix aligned with the slimmed contract.** `responseSanitization` pins, `alwaysReasons` in the isolation expectation, and per-adapter parser indirection assertions are gone; the per-model malformed/truncated parser test collapsed into one shared-parser test. Ghost-id stream tests were retargeted to `meta/muse-glimmer-30b` (same direct-content reasoning-effort class).
- **Test helper cleanup.** Removed the dead `tests/helpers/config-mock.ts` (shadowed by an inline mock in `config.test.ts`). `prepareRequest` tests pass `config` explicitly.

### Fixed

- **Overflow retry budget (`src/provider/turn-executor.ts`).** After successful compaction, reset `attempt` to `-1` and clear empty-stream / transient / invalid-tool counters so the compacted body gets a full inner-loop budget. History loop-breaker injects into the baseline before the attempt loop (independent of `autoContinueOnLoop`). Failed compaction throws a structured `context_overflow` / `token_limit` error instead of the raw stream error.
- **Overflow shrink (`src/models/summarizer.ts`, `src/provider/overflow-compactor.ts`).** `compactAndFit({ forceShrink: true })` truncates to the recent-token budget when summarization is a no-op. Overflow retry is skipped unless the payload actually shrinks.
- **Manifest sync (`package.json`, `scripts/sync-manifest.mjs`).** `precompile` no longer rewrites `package.json`. `sync:manifest` always parses `catalog.ts`; `sync:manifest:check` is the CI/check entry.

### Changed

- **Turn execution decomposition (`src/provider/turn-executor.ts`, `src/provider/chat-provider.ts`).** Extracted `ModelTurnExecutor` to handle request preparation, attempt loop, stream error recovery, loop breaker, and token breakdown reporting. `NimChatModelProvider` is now a thin VS Code adapter and iterative failover chain orchestrator (~570 lines down from ~1450 lines).
- **Unified compaction pipeline (`src/models/summarizer.ts`, `src/provider/overflow-compactor.ts`, `src/provider/request-builder.ts`).** Replaced separate formulas with `compactAndFit` for proactive preflight compaction, hard limits, and server-side context overflow retries. Overflow compaction inspects the failing candidate request body rather than re-converting all VS Code chat messages from scratch.
- **Modular tool parser (`src/tools/tool-schema.ts`, `src/tools/request-context.ts`, `src/tools/argument-repair.ts`, `src/tools/canonical-key.ts`, `src/tools/parser.ts`).** Split `parser.ts` into single-responsibility modules for schema extraction/validation, Copilot preamble scraping, argument repairing/aliases, and duplicate suppression canonical keys. `parser.ts` remains as a clean re-export barrel.
- **Aggregator encapsulation (`src/provider/tool-call-aggregator.ts`, `src/provider/stream-pump.ts`).** Added `tryEmitText` and `recordInvalidToolCall` to `ToolCallStreamAggregator`. `stream-pump.ts` no longer reaches into aggregator internals (`getToolSchemas()`, `getRequestContext()`, `getEmittedTextToolCallKeys()`).
- **Catalog manifest synchronization (`scripts/sync-manifest.mjs`, `package.json`).** Added `sync:manifest` / `sync:manifest:check` to synchronize `package.json` model enums and `scripts/nim-models-probe.mjs` against `MODEL_LIST` (opt-in; not a compile side effect).
- **Catalog-keyed adapter dispatch (`src/models/catalog.ts`, `src/models/adapters/index.ts`).** Each `MODEL_LIST` entry has an `adapter` id. Curated IDs resolve through `ADAPTERS_BY_ID`; family regex remains only for uncatalogued successors. Settings enums/defaults are asserted against `MODEL_LIST` in `tests/model-catalog.test.ts`. Capability matrix no longer re-authors catalog rows.
- **Shared Nemotron / reasoning-effort helpers (`src/models/adapters/base.ts`, `nemotron.ts`).** One `NEMOTRON_TOOL_SYSTEM_MESSAGE`; `assignReasoningEffort` writes `"none"` for unknown modes (Ultra no longer no-ops). Hygiene (`VISIBLE_REPLY_HYGIENE_MESSAGE`) is attached whenever tools are enabled, even without a vendor tool prompt.
- **Layering and dead code.** `detectCycleHint` lives in `src/shared/cycle-detection.ts` so `turn-report` no longer imports provider. Removed `ELITE_MODELS_WHITELIST`, unused `parseXmlParameters`, and `ensureApiKey(silent)`. Stream pump takes a per-turn generation snapshot (`maxRepeatedLines` / `autoContinueOnLoop`) instead of re-reading `ConfigManager`. Discovery `maxInputTokens` subtracts the curated `maxOutputTokens` instead of clamping it to 65536. Shared `DEFAULT_MAX_OUTPUT_TOKENS` lives in `src/shared/token-defaults.ts`.
- **Overflow re-enters the attempt loop (`src/provider/chat-provider.ts`).** Stream `context_overflow` / `token_limit` compact via `applyOverflowCompaction` and `continue` the same retry `for` (empty-stream / invalid-tool / usage+status-bar). Removed the one-shot `runStreamAttempt` overflow path. Turn snapshot `NimConfig` is passed into `prepareRequest` and overflow summarization. Tool JSON parse and invalid-call copy live in `src/tools/json-args.ts` and `src/tools/invalid-call-messages.ts`.
- **Module splits and HTTP DIP.** Embedded tool text parsing is `src/tools/embedded-parser.ts`. Message extractors / token estimates are `src/messages/parts.ts` and `src/messages/token-estimate.ts`. `api/client.ts` no longer reads workspace config (callers pass retries / idle timeout; defaults are `DEFAULT_NETWORK_CONFIG`). Vision analysis goes through `chatCompletion()`. Nemotron family shares `NemotronFamilyAdapter`; Inkling/Muse Glimmer use `ReasoningEffortAdapter`.

## [0.9.7] - 2026-09-02

### Fixed

- **Invalid-tool retry is no longer one-shot (`src/provider/chat-provider.ts`).** `invalidToolRetryCount` follows `maxEmptyStreamRetries`. After the cap, a skipped-only unknown-tool stream throws `empty_stream` with `failingAttemptHasVisibleContent` cleared so failover can continue instead of recording `ok` on a preamble. Follow-up to the 0.9.6 503 retry (issue #10 reopen).

## [0.9.6] - 2026-09-01

### Fixed

- **SSE 503 after an invalid-tool retry (`src/provider/chat-provider.ts`, `src/provider/fallback-orchestrator.ts`).** In-stream `server_error` (HTTP/SSE 503) with no content on the current attempt now retries the same request body, then failsover. The no-splice gate uses that attempt's visible output, not earlier preamble from an invalid-tool retry, so a later 503 no longer kills the Copilot turn. Network retries still inject the "start over" nudge; 503 retries do not. Resolves #10.
- **Visible-reply hygiene (`src/models/adapters/base.ts`).** Dropped the stream-side scaffold/`_vscodecontentref_` sanitizer. Tool-enabled profiles append `VISIBLE_REPLY_HYGIENE_MESSAGE` so models are instructed not to emit XML section wrappers or `_vscodecontentref_` links.

## [0.9.5] - 2026-08-30

### Changed

- **Lightning picker restored (`src/models/catalog.ts`, `src/shared/constants.ts`).** `nvidia/nemotron-3.5-lightning-30b-a3b` is healthy again: picker name is `Nemotron 3.5 Lightning 30B` (no Unavailable subtitle), and last-resort text failover may select it. Bumped `MODELS_CACHE_VERSION=16` so cached picker labels refresh.

### Fixed

- **Phrase-cycle repetition guard (`src/provider/repetition-guard.ts`).** `RepetitionGuard` now scans unterminated `pendingLine` (and a single completed line) for a repeating 6-word gram (3 hits, 4000-char window), so Super 120B-style run-on paragraph loops without newlines trip mid-stream. Identical completed lines still honor `maxRepeatedLines`. `detectCycleHint` is a boolean wrapper over `detectPhraseCycle`. Addresses the v0.9.2 reopen of #7.

## [0.9.4] - 2026-08-29

### Added

- **Session log export (`src/shared/logging.ts`, `src/shared/turn-report.ts`, `src/extension.ts`, `src/shared/config.ts`, `package.json`).** Always-on in-memory ring of technical events (retries, budget, finish reasons, tool names) even when debug output is off. Command Palette **NVIDIA NIM: Save Session Logs** writes one JSON (`turns` + `events` + redacted settings) to Downloads; **Save Last Turn Report** remains an alias. New settings `nvidia-nim.developer.logStreamChunks` and `nvidia-nim.developer.logUserMessages` (default `false`) opt into SSE chunk dumps and outgoing message bodies. Default debug output is technical-only.

### Changed

- **Debug defaults (`src/provider/stream-pump.ts`, `src/provider/request-builder.ts`).** `stream chunk` and `Outgoing request messages` are tagged log kinds and no longer appear when debug logging is enabled unless their settings are on.

## [0.9.3] - 2026-08-29

### Added

- **Last turn report (`src/shared/turn-report.ts`, `src/provider/chat-provider.ts`, `src/extension.ts`, `docs/troubleshooting.md`, `docs/configuration.md`).** Always-on in-memory ring (last 5 stream hops) with redacted sampling/tool/finish metadata and a cheap `cycleHint`. Command Palette **NVIDIA NIM: Save Last Turn Report** writes `nvidia-nim-turn-report-YYYYMMDD-HHMMSS.json` to the user Downloads folder (`revealFileInOS`); if that write fails, falls back to Save dialog. Debug logging does not need to be on first. Addresses diagnosis for #7.

### Changed

- **Documentation modularization (`docs/*`).** Split the monolithic `docs/README.md` user guide into modular topic guides (`docs/getting-started.md`, `docs/models.md`, `docs/failover.md`, `docs/tools-and-agent.md`, `docs/context-management.md`, `docs/configuration.md`, `docs/troubleshooting.md`), with `docs/README.md` serving as the central documentation hub.
- **Packaging (`.vscodeignore`).** Exclude `coverage/**` from VSIX payloads (0.9.2 shipped ~2 MiB of lcov/HTML reports).
- **Text last-resort failover (`src/models/catalog.ts`).** If the configured text fallback is missing from the live catalog, `getFallbackModel` now sweeps remaining available models and skips `pickerStatus: "unavailable"` entries (Lightning).
- **Fallback notices (`src/provider/fallback-orchestrator.ts`).** `network_error` is failover-eligible. Capacity labels distinguish network/server/overflow from rate limits.
- **Thinking emission (`src/provider/stream-pump.ts`).** Thinking parts are buffered until the attempt emits visible text or a tool call, so thinking-only empty streams can fail over without splicing two models into one turn.
- **Vision analysis tool (`src/tools/vision.ts`).** Uses `fallback.visionModel` when that id is cached; HTTP retries follow `maxHttpRetries`.
- **Unknown reasoning modes (`src/provider/request-builder.ts`).** Unsupported Copilot/global modes map to the adapter's first effort mode instead of silently forcing `none`.

### Fixed

- **Stream `finish_reason` (`src/provider/chat-provider.ts`, `src/provider/stream-pump.ts`).** `length` auto-continues once (or prints a truncation notice). `content_filter` throws `invalid_request` when nothing visible was emitted, otherwise appends a filter notice.
- **Hanging colon detector (`src/provider/stream-pump.ts`).** Visible text is accumulated so a colon split across SSE parts still triggers auto-continue.
- **SSE `{error, choices: []}` (`src/api/client.ts`).** Empty `choices` no longer hide stream error objects.
- **Local `token_limit` compaction (`src/provider/chat-provider.ts`).** Budget misses compact once like `context_overflow` before hopping models.
- **Oversized `number[]` chat images (`src/messages/converter.ts`).** Number-array image parts honor the 20 MiB cap and throw `invalid_request` instead of dropping the image.
- **Missing API key (`src/provider/chat-provider.ts`).** Turns fail with `LanguageModelError.NoPermissions` instead of completing as a successful assistant message. `auth_failed` / `model_unavailable` map to Copilot `NoPermissions` / `NotFound` when those constructors exist.
- **API key clear (`src/extension.ts`).** Clearing SecretStorage invalidates the model cache and warns that the Copilot Manage Models group may still hold a key.

## [0.9.2] - 2026-08-28

### Removed

- **`stepfun-ai/step-3.7-flash` catalog de-list (`src/models/catalog.ts`, `package.json`, `README.md`, `docs/README.md`, `scripts/nim-models-probe.mjs`).** NVIDIA NIM returned HTTP 410 Gone (`end of life on 2026-08-28`). Dropped the id from `MODEL_LIST` and fallback/summarization enums. Preserved `StepfunAdapter` for a possible successor. Bumped `MODELS_CACHE_VERSION=15`. Addresses the Step 3.7 Flash report in #9.

### Changed

- **Default failover models (`src/models/catalog.ts`, `package.json`).** Text fallback and summarization default is `nvidia/nemotron-3-super-120b-a12b`. Vision fallback default is `meta/muse-glimmer-30b` (MiniMax M3 stays in the catalog but is no longer the automatic vision backup).
- **Lightning picker label (`src/models/catalog.ts`, `src/models/discovery.ts`).** `nvidia/nemotron-3.5-lightning-30b-a3b` remains in `/v1/models` and the curated list, but the Copilot picker now shows `Nemotron 3.5 Lightning 30B (Unavailable)` with subtitle `Unavailable` so overload/404 confusion is visible. The model stays selectable.
- **Follow-up hardening after the Unreleased audit (`src/provider/*`, `src/api/client.ts`, `src/tools/parser.ts`, `src/models/summarizer.ts`, `src/shared/*`).** Overflow compaction now rethrows `empty_stream` / `rate_limited` / `timeout` / `network_error` instead of masking them as `context_overflow`; an exhausted `FetchAttemptBudget` no longer walks the fallback chain; summarization consumes the same budget; `maxHttpRetries: 0` means one try; empty-stream/network retries honor config instead of a hard `attempt < 2`; overflow retry restores adapter system prompts and tool token counts; text-only + image requests fail over via `model_unavailable`; thinking-only turns may fail over when no visible content was emitted; SSE `{error}` objects are classified; extracted XML parameters only fill the same tool name; native `buf.args` and incomplete XML text are capped; HTTP error bodies truncated; chat images share the 20 MiB vision cap; `emitThinkingPart` reads `reasoning.showInChat`; invalid-tool retry is a user turn; ContextLimitStore ignores implausible reported maxima; discovery keeps an in-memory catalog per API-key fingerprint.
- **Artificial Analysis Intelligence Index Documentation (`README.md`, `docs/README.md`).** Integrated verified Artificial Analysis Intelligence Index scores across the curated catalog in both `README.md` (`Supported Models` table) and `docs/README.md` (`Model Comparison Matrix`), sorting models by verified capability scores (ranging from Kimi K3 at 60 down to Nemotron 3.5 Lightning at 24).
- **Chat response orchestration (`src/provider/chat-provider.ts`, `stream-pump.ts`, `fallback-orchestrator.ts`, `overflow-compactor.ts`, `loop-breaker.ts`, `request-snapshot.ts`, `src/shared/fetch-attempt-budget.ts`).** Split the former 1752-line `provideLanguageModelChatResponse` god-method: stream consumption lives in `runStreamAttempt`, overflow compaction in `buildOverflowRetryRequest`, loop-breaker injection in `injectHistoryLoopBreaker`, and failover is an iterative loop over a shared `FetchAttemptBudget` (no recursive re-entry, no per-hop reset to 6 attempts, `consume()` never goes negative). Each stream attempt clones the baseline request body so network/tool/loop nudges cannot stack across failures.
- **Shared utilities (`src/shared/bounded-map.ts`, `proposed-apis.ts`, `json-repair.ts`, `think-tags.ts`, `tool-fields.ts`, `tool-call-ids.ts`, `src/tools/tool-kinds.ts`).** LRU `BoundedMap` for adapter + runtime-info caches; proposed `LanguageModelThinkingPart` / `LanguageModelChatToolMode` casts centralized; `parseJsonOrRepair` with a 65,536-character cap; single `THINK_TAG_PAIRS` list; shared `AUXILIARY_*` field sets; documented `tool_` / `text_tool_` id prefixes; token-based tool taxonomy (so `"thread"` is not a read tool and `"file_info"` is not an edit tool).

### Fixed

- **HTTP 410 Gone classification (`src/api/errors.ts`, `src/api/client.ts`).** 410 (including RFC 7807 `"status":410` bodies and SSE `{error.status|code}`) maps to `model_unavailable` so chained failover runs. 410 is not HTTP-retried.
- **Prompt-injection in `repairToolArguments` (`src/tools/parser.ts`).** Stopped aliasing generic `path` onto `filePath`, stopped filling `filePath`/`cwd` from regex-extracted chat text, and capped repaired line spans at 200. Tool identifiers `__proto__` / `prototype` / `constructor` are rejected.
- **SSE buffer bounds (`src/api/client.ts`).** Partial-line buffer capped at 1 MiB; completed lines over 4 MiB are dropped. `cancelReader` now awaits `reader.cancel()` in `finally` so the socket is closed.
- **Config / resource races (`src/extension.ts`, `src/shared/logging.ts`, `src/api/key-resolver.ts`).** `onDidChangeConfiguration` invalidates runtime caches for `fallback`/`network`/`context`; output channel is a module-level handle disposed on deactivate (not `globalThis`); `_apiKeyPrompt` is assigned before await; model key binding property is non-enumerable; API keys are format-checked on save; auto-migration is skipped in untrusted workspaces; init failures surface on the status bar. Logging no longer imports `ConfigManager` (cycle broken); Bearer redaction matches 4+ character tokens and non-Bearer `Authorization` headers.
- **README version badge.** Marketplace shield is now dynamic instead of a hardcoded `v0.7.0`.

### Security

- Pinned transitive `minimist@1.2.8` via `package.json` `overrides`.

## [0.9.1] - 2026-08-27

### Added

- **`deepseek-ai/deepseek-v4-pro-0813` Integration (`src/models/catalog.ts`, `src/shared/constants.ts`, `package.json`, `tests/model-capability-matrix.test.ts`).** Added curated catalog support for `deepseek-ai/deepseek-v4-pro-0813` featuring a 1,048,576-token context window, 131,072 max output tokens, native tool calling, and streaming reasoning control via `DeepSeekAdapter` and `chat_template_kwargs` (`thinking: true`, `reasoning_effort: "high"` / `"max"`). Updated configuration schemas in `package.json` for fallback and summarization models, updated the capability test matrix, and bumped `MODELS_CACHE_VERSION=14`.

## [0.9.0] - 2026-08-26

### Added

- **`nvidia/nemotron-3-super-120b-a12b` Integration (`src/models/catalog.ts`, `src/models/adapters/nemotron-super.ts`, `src/models/adapters/index.ts`, `src/shared/constants.ts`, `package.json`, `tests/model-capability-matrix.test.ts`, `tests/model-catalog.test.ts`, `tests/model-profile.test.ts`).** Added full support for NVIDIA's LatentMoE reasoning and agentic model `nvidia/nemotron-3-super-120b-a12b` featuring a 1,000,000-token context window, 65,536 max output tokens, native OpenAI tool calling, and dedicated reasoning control via `chat_template_kwargs` (`"none"`, `"low"`, `"high"` with `low_effort: true` support). Added `NemotronSuperAdapter`, updated extension settings enums for fallback and summarization, and bumped `MODELS_CACHE_VERSION=13` to automatically refresh cached model catalogs across VS Code instances.

### Fixed

- **Cross-File Line Range Scoping & `read_file` / MCP Tool Defaulting (`src/tools/parser.ts`, `src/provider/chat-provider.ts`, `tests/tools-parser.test.ts`).** Fixed a bug in `repairToolArguments` where active editor selection line ranges (`context.startLine`, `context.endLine`) were erroneously applied to `read_file` or `view_file` calls for different files or whenever line numbers were omitted by the model. File-reading tools now consistently default to starting from line `1` (and `endLine = startLine + 499`), and editor selection line numbers are strictly scoped to edit tools operating on the matching active context file (`isMatchingContextFile`). Added bidirectional property alias resolution for MCP tools (`AbsolutePath`, `StartLine`, `TargetFile`, `CodeContent`), and decoupled `hasRetriedInvalidToolCall` in `LanguageModelChatProvider` so duplicate/invalid tool calls occurring after an auto-continue retry reliably trigger corrective feedback. Resolves #8.

## [0.8.1] - 2026-08-25

### Fixed

- **Kimi K3 Immutable Penalty Protection (`src/models/adapters/kimi.ts`, `src/models/adapters/base.ts`, `src/provider/request-builder.ts`, `tests/provider/request-builder.test.ts`).** Added adapter-level penalty capability guards (`supportsPresencePenalty: false`, `supportsFrequencyPenalty: false`). Even if a user explicitly configures `nvidia-nim.generation.presencePenalty` or `frequencyPenalty` in VS Code settings, `NimRequestBuilder` automatically suppresses these unsupported keys for Kimi K3, preventing NVIDIA NIM `HTTP 400 Bad Request` (`presence_penalty is immutable for this model and must be 0`) while still permitting `repetition_penalty`.
- **NVIDIA NIM Immutable Sampling Penalty Rejection (`src/models/adapters/nemotron.ts`, `src/models/adapters/nemotron-lightning.ts`, `src/provider/request-builder.ts`, `tests/provider/request-builder.test.ts`).** Removed hardcoded automatic default penalty injection (such as adapter-level defaults `0.15`/`0.08` and low-temp heuristics). User-configured penalty settings via `nvidia-nim.generation.frequencyPenalty`, `presencePenalty`, and `repetitionPenalty` remain fully supported and are directly forwarded to Nemotron and all other compatible models.

### Changed

- **Catalog Cleanup & Sunsetted Model De-listing (`src/models/catalog.ts`, `package.json`, `docs/README.md`, `README.md`).** Removed `thinkingmachines/inkling` from the active curated model catalog and extension fallback settings following its deprecation/sunset (HTTP 410 Gone) on NVIDIA NIM endpoints. Preserved `InklingAdapter` and its reasoning effort infrastructure in `src/models/adapters/inkling.ts` to ensure seamless zero-downtime support for any future successor models.

## [0.8.0] - 2026-08-24

### Added

- **Repetition Guard v2 with Code-Fence Awareness & History Loop Breaker (`src/provider/repetition-guard.ts`, `src/provider/chat-provider.ts`, `src/shared/config.ts`, `package.json`).** Re-introduced `RepetitionGuard` with markdown fence tracking (lines inside ` ``` ` ignored) to bound degenerate `Let me fix...` / `Let me run the test...` streaming loops without false-positive truncation on repetitive code generation. Default `nvidia-nim.generation.maxRepeatedLines=4` (0 disables). Integrated inter-turn loop detection: `detectHistoryLoop` scans last 5 assistant messages for 3+ identical preambles and `detectToolCallHistoryLoop` for 3+ identical tool calls; when detected, a breaker `system` message is injected, breaking agent-level loops that span multiple `provideLanguageModelChatResponse` invocations.
- **Sampling Penalty Controls (`src/types.ts`, `src/shared/config.ts`, `src/provider/request-builder.ts`, `package.json`).** Added `nvidia-nim.generation.frequencyPenalty` (-2..2), `presencePenalty` (-2..2) and `repetitionPenalty` (0.5..2) settings, wired through `ConfigManager.getGenerationConfig()` and `NimChatRequest`. `NimRequestBuilder` forwards penalties when explicitly configured; for low-temperature models (`temperature<=0.2`, e.g. DeepSeek `0` / GLM `0.1`) a mild default `frequency_penalty=0.2` + `presence_penalty=0.1` is applied automatically to discourage greedy verbatim loops without requiring user configuration. `repetition_penalty` is passed through to NVIDIA NIM when supported.
- **Auto-Continue on Loop/Hang (`src/shared/config.ts`, `src/provider/chat-provider.ts`, `package.json`).** Added `nvidia-nim.generation.autoContinueOnLoop` (`boolean`, default `true`) to keep the turn going instead of ending with `Stopped early`. When `RepetitionGuard` trips or the model hangs on a trailing `:` with no tool call, the provider now auto-retries once with a breaker nudge (`[NIM_LOOP_BREAKER] hey you got stuck, continue working`) instead of showing the notice; disable to restore the old notice behavior.

### Changed

- **Nemotron Hyperparameter & Prompt Calibration (`src/models/adapters/nemotron.ts`, `src/models/adapters/nemotron-lightning.ts`, `src/models/adapters/base.ts`, `src/provider/request-builder.ts`).** Kept `defaultTemperature = 1`, `toolTemperature = 1`, `defaultTopP = 0.95` per user request to preserve stochastic diversity without sacrificing coherence. Added adapter-level `defaultFrequencyPenalty=0.15`/`defaultPresencePenalty=0.08` wired via `NvidiaModelRequestProfile` and forwarded in `request-builder.ts` (precedence `modelOptions > generationConfig > adapterDefault > low-temp 0.2/0.1`) to provide mild repetition damping for Nemotron without requiring user `frequencyPenalty` config. Hardened `toolSystemMessage` to forbid preamble when a tool is needed. `RepetitionGuard` retained as safety-net (fallback, not primary) based on community feedback.
- **Scoped reasoning_content & Thinking History Support (`src/messages/converter.ts`, `src/models/adapters/kimi.ts`, `tests/model-profile.test.ts`, `tests/utils.test.ts`).** `convertMessages()` now extracts `LanguageModelThinkingPart` from assistant history into `reasoning_content`. `KimiAdapter.applyMessagesWorkaround()` was refined to strictly patch assistant messages containing `tool_calls` when `reasoning_content` is missing, eliminating dummy whitespace injection on plain text assistant turns.
- **`read_file` Argument Auto-Repair & Auxiliary Field Sanitization (`src/tools/parser.ts`, `src/messages/converter.ts`, `tests/tools-parser.test.ts`).** `repairToolArguments` now automatically provides default `startLine = 1` and `endLine = 500` (along with `mode = "full"`) when models invoke file-reading tools with an explicit `filePath` but omit line ranges. Added `startLine` and `endLine` to `AUXILIARY_REQUIRED_FIELDS` in `toModelFacingSchema` so client schemas do not force models into arbitrary line estimation, eliminating `Tool call read_file was rejected: missing startLine, endLine` retry loops during agent execution.
- **Sampling Defaults for Loop-Prone Models (`src/provider/request-builder.ts`).** Low-temp profiles (`temperature<=0.2`, e.g. DeepSeek `0`/GLM `0.1`) receive `frequency_penalty=0.2` + `presence_penalty=0.1` when no explicit penalty/`top_p` is set; Nemotron now receives `frequency 0.15/presence 0.08` via adapter defaults even though `top_p=0.95` is set (decoupled from `hasExplicitTopP`), providing root-cause damping without user config and without leaking presence when frequency is explicitly disabled (`frequencyPenaltyAutoApplied` guard).
- **Repetition Guard Hardening (`src/provider/repetition-guard.ts`, `src/provider/chat-provider.ts`).** Guard normalization is now Unicode-aware (`NFKC` + `\p{L}\p{N}`) so Cyrillic/CJK loops are caught; incomplete lines split across SSE chunks are buffered via `pendingLine` + `flush()`; fence tracking supports both ` ``` ` and `~~~` and auto-resets after `MAX_FENCE_SKIPPED_LINES=5000` to avoid being stuck on unclosed fences; `lineCounts` is bounded (`MAX_TRACKED_LINES=4096`, key truncated `MAX_KEY_LENGTH=200`); inter-turn breaker now uses stable marker `[NIM_LOOP_BREAKER]`, scans both request and history for dedup, injects as `user` (not trailing `system`), combines preamble+tool notices, and logs overflow instead of silently dropping; tool loop detection now uses canonical `buildToolCallCanonicalKey` with `sortObjectKeys` and `tryParseJsonValue` for key-order-insensitive string args.
- **Stream Idle Timeout Alignment (`src/shared/constants.ts`, `src/api/client.ts`).** `STREAM_IDLE_TIMEOUT_MIN/MAX_MS` aligned to declared `streamIdleTimeout` schema `15..600s` (was `60..300s`); adaptive idle (`maxOutputTokens/10`) now honors user `streamIdleTimeout` as a floor and clamps `configuredIdleTimeoutMs` to `MIN/MAX` to prevent silent promotion/clamping drift.

### Fixed

- **Secret Redaction in Logs (`src/shared/logging.ts`).** `debugLog/outputLog/errorLog/warnLog` now redact `Bearer` tokens, `nvapi-` keys, and sensitive object keys (`apiKey`, `authorization`, etc.) via `redactSecrets`/`redactValue` and preserve two-argument `console.*` format for test compatibility; prefixes are built lazily to survive `constants→config→logging` cyclic import (`[undefined Debug]` fix).
- **API Key InputBox Prefill (`src/extension.ts`).** `Manage API Key` no longer pre-fills `SecretStorage` value into `value` (renderer-memory exposure); uses `placeHolder` with guidance instead, preserving clear-on-empty semantics.
- **Unhandled Initialization Rejection (`src/extension.ts`).** `void initializeStoredApiKey(...).catch` now logs via `outputLog` instead of leaking an unhandled promise rejection on startup races.
- **Non-Streaming Global Timeout (`src/api/client.ts`).** `fetchModelsOrThrow`/`chatCompletion` now wrap the caller signal with `AbortSignal.timeout(NON_STREAM_REQUEST_TIMEOUT_MS=120s)` via `withRequestTimeout` + `errorForAbortedSignal` distinction so hung TCP connections surface as `timeout` (not `AbortError`) and still respect user cancellation; `readWithTimeout`/`waitForRetry` abort paths preserve `TimeoutError` reason.
- **Stream Early-Break Cancellation (`src/api/client.ts`).** `streamChatCompletion` now tracks `streamCompleted` and uses idempotent `cancelReader` (`readerCancelled` flag) so timeout-abort and breaker `break` each cancel the underlying reader exactly once; `finally` only cancels when not normally completed, fixing `cancel` call-count expectations and closing the connection on early guard trip.
- **Model ID Validation (`src/shared/config.ts`).** `sanitizeKnownModelId` validates `fallback.model`, `fallback.visionModel`, `fallback.priorityList` entries, and `context.summarizationModel` against `MODEL_LIST` with `warnLog` on unknown ids, preventing silent fallback to unavailable models and fixing `maxChainLength` overcount.
- **Surrogate-Safe Truncation (`src/messages/converter.ts`, `src/models/summarizer.ts`).** `truncatePreservingSurrogates` avoids splitting UTF-16 surrogate pairs when truncating `toolResults` (`maxToolResultChars`) and summarizer `messagesToText`/`bodyLimit`.
- **Status Bar Markdown Injection (`src/shared/status-bar.ts`).** Tooltip now uses `isTrusted=false` (no command links needed) and escapes `modelName` via `escapeMarkdown` (`[\\`\*\_[\]()|<>]`) to prevent table/link injection.
- **Stray Console Artifact (`tests/provider/chat-provider.stream.test.ts:524`).** Removed `console.log("TEST REPORT PART:")` mock implementation left from debugging.

## [0.7.0] - 2026-08-23

### Added

- **`moonshotai/kimi-k3` Integration (`src/models/catalog.ts`, `src/models/adapters/kimi.ts`, `tests/model-capability-matrix.test.ts`).** Added full support for the new flagship multimodal model `moonshotai/kimi-k3` featuring a 1,048,576-token context window, native tool calling, vision support, and multi-level streaming reasoning controls via top-level `reasoning_effort` (`"none"`, `"low"`, `"high"`, `"max"`).
- **Fallback Priority List (`nvidia-nim.fallback.priorityList`, `src/models/catalog.ts`, `src/provider/chat-provider.ts`).** New ordered setting (default `[]`) tried sequentially before the single `fallback.model`/`fallback.visionModel` slots. `getFallbackModel` now accepts `priorityList` and `triedModelIds`, skipping unknown, unavailable, already-tried, and the currently failing models; vision requests filter candidates by `supportsVision` with the existing last-resort vision sweep preserved. The failover engine replaced its single-hop `isFallbackAttempt` guard with depth-based chaining (`fallbackDepth`, `triedFallbackModelIds` request options), allowing up to `priorityList.length + 1` hops per request. When every candidate in the chain fails, a structured error now reports the full tried chain (`Tried chain: model-a -> model-b -> ...`) plus the last underlying error instead of surfacing a bare `rate limited`. Addresses #6.
- **Repetition Loop Guard (`nvidia-nim.generation.maxRepeatedLines`, `src/provider/repetition-guard.ts`).** Streams are monitored with a line-frequency counter over normalized answer text (lowercased, punctuation collapsed, lines under 10 significant characters ignored). When any line repeats the configured number of times (default `4`, `0` disables), further visible text is suppressed and a single markdown notice (`Stopped early: the model kept repeating the same output`) is emitted before finishing normally — bounding degenerate `Let me fix...` model loops without failing the turn.

### Removed

- **Decommissioned Model Cleanup (`src/models/catalog.ts`, `package.json`, `scripts/nim-models-probe.mjs`).** Removed `moonshotai/kimi-k2.6` (returning HTTP 404, superseded by `kimi-k3`) and `z-ai/glm-5.2` (removed from NVIDIA NIM catalog).
- **Proposed chatProvider UX Surface (`package.json`, `src/models/catalog.ts`, `src/models/discovery.ts`, `src/provider/chat-provider.ts`, `src/extension.ts`).** Dropped the entire proposed `chatProvider` API surface: the `chatProvider` entry in `enabledApiProposals`, the `nvidia-nim.ui.editToolsHint` setting, `KNOWN_EDIT_TOOLS`/`getEditToolsHint`, `getModelWarningText`, and the `isBYOK`/`statusIcon`/`warningText`/`capabilities.editTools` model metadata fields (plus their runtime gating in `mapToChatInformation` and the provider constructor). The extension now exposes only the stable model-information contract; the usage `LanguageModelDataPart` reporting for the Copilot context-window widget is unaffected.

### Changed

- **Catalog Whitelist Renaming (`src/models/catalog.ts`, `src/models/cache.ts`, `src/models/discovery.ts`, `src/tools/vision.ts`).** Renamed `ELITE_MODELS_WHITELIST` to `MODEL_LIST` across the codebase while retaining an alias for backwards compatibility.
- **Config Surface (`src/shared/config.ts`, `package.json`).** `FallbackConfig.priorityList: string[]` (sanitized: trimmed, empties/non-strings dropped, non-arrays coerced to `[]`) and `GenerationConfig.maxRepeatedLines: number` (clamped 0..50).
- **Native Context-Window Usage Reporting (`src/provider/chat-provider.ts`).** `provideLanguageModelChatResponse` now emits a terminal `LanguageModelDataPart` (MIME `usage`) carrying the OpenAI usage shape (`prompt_tokens`, `completion_tokens`, `total_tokens`) parsed from the NIM SSE stream. Copilot Chat's extension-contributed endpoint wrapper (`ExtensionContributedChatEndpoint.usageFromDataPart`) consumes this part and feeds the chat context-window widget, which previously rendered a permanent `0 / 1M tokens (0%)` for extension-contributed models. Emission is guarded (`vscode.LanguageModelDataPart.json` feature detection), skipped when the stream carries no usage numbers, and emitted exactly once per outer request — including after empty-stream retries and on the context-overflow compaction retry path; smart-fallback re-invocations report their own usage from the inner call.

## [0.6.1] - 2026-08-19

### Added

- **Vision-Aware Smart Fallback (`src/models/catalog.ts`, `src/provider/chat-provider.ts`).** Integrated capability-based fallback routing (`FallbackModelSelectionOptions`). When a failover event occurs on a request containing image inputs (`NimRequestBuilder.hasImageInput`), the system dynamically routes to a vision-capable fallback model instead of a text-only model.
- **Dedicated Vision Fallback Setting (`nvidia-nim.fallback.visionModel`).** Added configurable setting under `contributes.configuration.properties` (default: `minimaxai/minimax-m3`). If the primary `fallback.model` is text-only (e.g. `Nemotron 3.5 Lightning 30B`), image-containing requests automatically resolve to `fallback.visionModel`.
- **Fallback Collision Recovery.** If the primary failing model is itself the designated fallback model, `getFallbackModel` automatically elects the next available vision-capable model from `ELITE_MODELS_WHITELIST` (`stepfun-ai/step-3.7-flash`, `thinkingmachines/inkling`, etc.).
- **Fallback Configuration Unit & Stream Tests (`tests/config.test.ts`, `tests/model-catalog.test.ts`, `tests/provider/chat-provider.stream.test.ts`).** Added comprehensive test coverage for default and custom `fallback.visionModel` settings, multimodal fallback resolution, collision prevention, and end-to-end multimodal fallback streaming.

### Changed

- **Kimi k2.6 Deprecation Notice (`src/models/catalog.ts`, `tests/model-capability-matrix.test.ts`).** Updated `moonshotai/kimi-k2.6` display name to `Kimi k2.6 (Deprecated)` to signal server-side 404 unavailability on NVIDIA NIM while maintaining transparent failover to `minimaxai/minimax-m3`.

## [0.6.0] - 2026-08-18

### Added

- **Enterprise Configuration Schema.** Declared full configuration trees in `package.json` across `fallback.*`, `network.*`, `reasoning.*`, `generation.*`, `tools.*`, `context.*`, `ui.*`, and `developer.*`.
- **Centralized Typed ConfigManager (`src/shared/config.ts`).** Type-safe config accessors with default constants, numeric boundary clamping (e.g. `streamIdleTimeout` 15..600s, `maxHttpRetries` 0..10, `safetyMarginPercent` 0..10%), and seamless backward compatibility with legacy `reasoningMode` and `showReasoning`.
- **Configurable Network & Stream Timeouts (`src/api/client.ts`).** Integrated `ConfigManager.getNetworkConfig()` across `fetchWithRetry`, `fetchModelsOrThrow`, `chatCompletion`, and `streamChatCompletion`. Added granular `firstTokenTimeoutMs` support for early TTFT timeout detection alongside customizable `streamIdleTimeout`.
- **Dedicated Summarization Model & Context Settings (`src/models/summarizer.ts`, `src/shared/constants.ts`).** Decoupled conversation history summarization from fallback model using `nvidia-nim.context.summarizationModel`. Added dynamic `safetyMarginPercent` scaling and `autoCompactOnOverflow` guard.
- **Advanced Failover Engine & In-Chat Notice (`src/provider/chat-provider.ts`, `src/models/catalog.ts`).** Transient single-turn failover with configurable triggers (`onRateLimit`, `onModelUnavailable`, `onEmptyStream`, `onTimeout`, `firstTokenTimeoutSeconds`), custom fallback model selection (`fallback.model`), in-chat markdown callout banners (`showNoticeInChat`), and recursion depth guards ($\le 1$).
- **Generation & Tools Control (`src/provider/request-builder.ts`, `src/tools/parser.ts`).** Global sampling temperature (`generation.temperature`), nucleus sampling (`generation.topP`), maximum output cap (`generation.maxOutputTokens`), reasoning mode default (`reasoning.mode`), auto-repair toggle (`tools.autoRepairArguments`), auto-retry invalid calls toggle (`tools.autoRetryInvalidCalls`), and duplicate read suppression toggle (`tools.suppressDuplicateReads`).
- **UI & Developer Diagnostics (`src/shared/status-bar.ts`, `src/shared/logging.ts`, `src/extension.ts`).** Reactive status bar visibility toggle (`ui.showStatusBarItem`), developer debug logging integration (`developer.debugLogging`), and timing breakdown telemetry (`developer.logTimingBreakdowns`).
- **Clean Build Pipeline (`scripts/clean.mjs`).** Added zero-dependency cross-platform clean script and `"precompile"` hook in `package.json` to ensure `out/` is wiped before compilation, guaranteeing lean and artifact-free VSIX builds.
- **SEO & Marketplace Discoverability.** Expanded `package.json` keywords to target `deepseek-v4`, `nemotron`, `reasoning`, `thinking`, `agentic`, and `copilot-agent`.
- **Configuration Unit Test Suite (`tests/config.test.ts`, `tests/api.test.ts`, `tests/summarizer.test.ts`, `tests/provider/chat-provider.stream.test.ts`, `tests/provider/request-builder.test.ts`, `tests/tools-parser.test.ts`, `tests/status-bar.test.ts`).** Comprehensive tests covering defaults, boundary clamping, legacy fallback mappings, first-token timeout cancellation, dedicated summarization models, advanced failover triggers, generation hyperparameters, tool execution flags, and UI status bar visibility.

### Changed

- **Marketplace listing.** `displayName` is **NVIDIA NIM Agent**. `homepage` points at the Marketplace item, `bugs` at GitHub Issues. README now leads with an Install CTA and a native-reasoning demo GIF.

### Removed

- **Legacy `toggleShowReasoning` Command.** Removed deprecated `nvidia-nim.toggleShowReasoning` command, constant, and documentation; model reasoning is now rendered natively via VS Code's `LanguageModelThinkingPart` and controlled directly via the Copilot Chat model picker dropdown.

## [0.5.5] - 2026-08-18

### Added

- **Tag-stack XML tool scanner.** Hermes/Nemotron, Anthropic/Standard, Invoke, Qwen JSON inside `<tool_call>`, standalone `<function=name>`, and standalone `<parameter>` are parsed by a single cursor/stack in `src/tools/xml-tool-scanner.ts`. Inside a parameter, only `</parameter>` / `</tool_parameter>` ends the value, so string literals such as `const endToken = "</tool_call>";` stay in the argument instead of truncating the call.
- **Argument Fusion Engine.** Text-streamed XML parameters are merged into native tool-call JSON when the model omitted those keys.
- **Property alias resolution.** Missing required fields are filled from aliases (`filePath` <= `path`/`targetFile`/`file`/`filename`/`uri`, `content` <= `code`/`text`/`data`/`body`, `startLine` <= `start`/`fromLine`, `endLine` <= `end`/`toLine`, `path` <= `directory`/`dir`/`cwd`, `query` <= `pattern`/`regex`, `command` <= `cmd`/`script`).
- **Narrow terminal repair.** For terminal/command tools only, a missing `goal` is copied from `explanation` (or a short `Run: …` prefix of `command`), a missing `explanation` is copied from `goal`, and a missing `mode` uses the first schema enum or `sync`. Missing file payloads and MCP fields are not invented.
- **Native tool contract.** Requests with tools always send `tool_choice: "auto"` (unless Copilot requires a tool). Model-facing schemas drop auxiliary required fields (`goal`, `explanation`, `mode`, …) and keep short descriptions so NIM's server-side parser is more likely to emit real `tool_calls` instead of XML in `content`.
- **Repeat terminal commands.** Historical duplicate suppression applies only to idempotent reads. `run_in_terminal` / write / edit may run again with the same arguments (for example compile after a failed build).
- **Search tools keep going.** Missing `isRegexp` defaults to `false`. `grep` / `search` / `find` are not treated as historical duplicates. Repair/duplicate guidance is sent back to the model as a retry turn, not printed in the user chat.
- **Native stream tool-call normalization.** `delta.tool_calls` and final `message.tool_calls` accept object arguments, missing ids, JSON strings, and index-keyed maps. An empty `tool_calls: []` no longer counts as a real call. `finish_reason: tool_calls` with no payload now retries once even after thinking, then surfaces a fallback instead of a silent turn. Duplicate same-argument calls are recorded as skips instead of disappearing.
- **Extended thinking tags.** The reasoning filter recognizes `<thought>`, `[THINK]`, and `<reasoning>`.

### Fixed

- **Tag-literal collision.** Non-greedy regex over a whole `<tool_call>…</tool_call>` no longer cuts file edits that contain `</tool_call>` or `</function>` in source. Quoted and regex literals such as `const token = "<tool_calls>";` or `/^\s*<\/tool_calls>/` are left as source text so the parser no longer swallows the token and dumps `";` plus the rest of the file into chat.
- **Markdown code fence protection & stream chunk buffering.** XML inside ` ``` ` fences is left as text. In-flight tool tags split across SSE chunks stay in `incompleteText` until they close.
- **XML and control token leak prevention.** Orphan tool close tags and Llama/ChatML/GLM control tokens are stripped from visible text, not from parameter values.
- **Source code string literal collision protection.** `getIncompleteTextToolCallName` only accepts `/^[a-zA-Z0-9_.-]{1,64}$/` identifiers.
- **Stringified JSON tool arguments repair.** Malformed array/object argument strings are repaired with `jsonrepair`.
- **Fallback on HTTP 404 Model Unavailable.** Fail over to `nvidia/nemotron-3.5-lightning-30b-a3b`.
- **Deduplicated error traces in VS Code UI.**

### Tests

- Parser tests for Hermes/Anthropic/Qwen XML, standalone parameters, argument fusion, aliases, fence protection, multi-chunk buffering, `</tool_call>` / `</function>` collisions, split `newString` chunks, terminal `goal` copy, and refusal to invent `content` or `rollbackOnFailure`.
- Extended `tests/utils.test.ts` for extra think-tag pairs.
- Stream tests for HTTP 404 failover onto Lightning.

## [0.5.4] - 2026-08-17

### Added

- **DeepSeek V4 Flash 0731.** NVIDIA withdrew the previous DeepSeek V4 Flash and V4 Pro endpoints. The catalog now ships `deepseek-ai/deepseek-v4-flash-0731` (picker name **DeepSeek V4 Flash 0731**) with the same 1,048,576-token window, 131,072-token output limit, tool calling, and `None` / `High` / `Max` reasoning modes.
- **Nemotron 3.5 Lightning 30B.** Added `nvidia/nemotron-3.5-lightning-30b-a3b` as a compact 30B/3B-active text model: 1,000,000-token context (confirmed by the live 1,048,576-token probe, which the hosted API rejected at exactly 1,000,000), 32,768-token output, tool calling, no vision. A dedicated adapter is registered ahead of the generic Nemotron adapter because Lightning uses `chat_template_kwargs.enable_thinking` plus `reasoning_budget`, not Ultra's `reasoning_effort`.
- **OpenRouter-style Lightning reasoning budgets.** Picker modes are `None` / `Medium` / `High` / `XHigh`. They map to `reasoning_budget` 0 / 50% / 80% / 95% of the request `max_tokens`, capped at 32,768. `None` sends `enable_thinking: false`.
- **HTTP 529 capacity fallback.** NVIDIA's `529 Overloaded` (`Service temporarily overloaded`) is classified as a retryable `rate_limited` error instead of a generic 5xx. After retries fail, the same Lightning fallback used for HTTP 429 fires, with an `Overloaded on …` notification.

### Changed

- **Rate-limit and summarizer fallback is Lightning.** DeepSeek Flash is no longer the automatic fallback: it is itself the model that is currently overloaded. `FALLBACK_MODEL_ID` is `nvidia/nemotron-3.5-lightning-30b-a3b` for both 429/529 recovery and conversation summarization. Lightning's 1M window is large enough to summarize an overflowed elite-model thread.
- **Isolated content-only replies stay visible.** When High/Max (or any isolated reasoning mode) is on but the model never emits `reasoning_content` or think tags, the reply is no longer stuffed into a `ThinkingPart` and no longer fails as `[EMPTY_STREAM]`. Untagged content is buffered until the stream ends or a reasoning signal appears; only then is it classified as thinking or as the answer.
- **Answer tokens stream after reasoning.** Once `reasoning_content` has finished, each `content` delta is flushed to the chat immediately. Previously the router held the answer until 150 characters or `</think>`, and the provider refused to flush text until `answerStarted`, so the whole answer appeared in one dump after the stream ended. An in-chunk `</think>` still splits leaked reasoning from the visible answer.
- **Model cache invalidated.** `MODELS_CACHE_VERSION` is 12 so stale Flash / Pro / old Lightning limits are dropped on the next refresh.

### Removed

- **DeepSeek V4 Flash (`deepseek-ai/deepseek-v4-flash`) and DeepSeek V4 Pro.** Both IDs are gone from NVIDIA NIM and from the curated whitelist, capability matrix, model-list probe, and README.

### Tests

- Extended the curated capability matrix for Flash 0731 and Lightning, including OpenRouter budget percentages and content-only High visibility.
- Added live 429/529 fallback coverage onto Lightning, 529 classification/retryability, and post-reasoning streamed text parts (`Hel` / `lo ` / `world`).
- Replaced leftover V4 Pro / old Flash fixtures so discovery, refresh, and picker tests use current whitelist IDs.

## [0.5.3] - 2026-08-16

### Changed

- **Safer adapter access.** The chat provider now uses optional chaining (`adapter?.`) instead of a non-null assertion when reading adapter hooks, so a missing adapter falls back to the shared tool-call parser instead of throwing.
- **`no-explicit-any` is an error.** `@typescript-eslint/no-explicit-any` is enforced as `error` so `as any` cannot land in `src/` or `tests/` unnoticed.
- **Shared test factories.** VS Code doubles (`makeToken`, `makeModel`, `makeMessages`, `makeChatOptions`, and related helpers) live in `tests/helpers/fakes.ts`. Call sites no longer use `as any` / `as unknown as` casts.
- **TypeScript target ES2022.** `tsconfig.json` `target` and `lib` moved from ES2020 to ES2022, matching `vscode ^1.125` and Node 22.

### Removed

- **Dead production APIs.** Removed unused `stripThinkTags`, `StatusBarManager.showUsage`, and `ContextLimitStore.clearForModel`, plus the unreachable token-classification fallback in `classifyPartTokens`.
- **Unused vision header parse.** `measureImageDataUrl` now returns only the decoded byte length; the unused MIME-type field is gone.

## [0.5.2] - 2026-08-14

### Added

- **Fetch-attempt budget.** Every response now shares a `MAX_TOTAL_FETCH_ATTEMPTS` connection budget across all of its stream attempts (initial tries, empty-stream, network, and context-overflow retries). Nested retry layers previously multiplied into ~9+ requests against a rate-limited endpoint; the observed worst case is now capped.
- **Overflow retry preserves tool calls and reasoning.** When a context-overflow compaction retry is issued, streamed `tool_calls` are aggregated and emitted instead of being silently dropped, and `reasoning_content` is surfaced as thinking parts. Tool results in the compacted history are now truncated (`maxToolResultChars`) and vision content is preserved via the same conversion options as the primary request.
- **Vision input validation.** The `nvidia_nim_analyze_image` tool now requires a base64 image data URL (`data:image/...;base64,...`) and rejects remote URLs and oversized payloads (max 20 MB) before any API access.
- **Clickable token breakdown.** The status bar keeps its refresh command active after showing the token-usage breakdown instead of becoming inert.
- **Retry budget test coverage.** Added provider/client tests for the fetch budget, the overflow-retry tool/reasoning paths, `max_tokens` error classification, network-retry message role, empty summarizer fallback, and circular log payloads.

### Changed

- **Context-overflow detection narrowed.** The overly broad `/max.*token/i` pattern was replaced with anchored variants requiring an explicit excess or limit. HTTP 400 validation errors such as `invalid value for 'max_tokens'` are no longer misclassified as `context_overflow`, avoiding needless history compaction and retries.
- **Rate-limit fallback detected by type.** The DeepSeek Flash fallback now fires on `NvidiaApiError` with `kind === "rate_limited"` instead of string-matching `[RATE_LIMITED]`.
- **Network-retry message role.** The guidance injected after a mid-stream network failure is now sent as a `user` turn, which is universally accepted by OpenAI-compatible backends, instead of a trailing `system` message.
- **Cryptographic tool-call IDs.** Generated tool-call IDs now use `crypto.randomUUID()` instead of `Math.random()`.
- **Empty summaries fall back to truncation.** If the summarizer returns an empty response, the previous-context fallback truncation is used instead of inserting an empty `[Previous conversation summary]`.
- **Logging resilience.** `debugLog`/`outputLog`/`warnLog`/`errorLog` no longer throw on circular payloads.
- **Token estimates consistent.** Unknown message parts contribute a placeholder token count in category breakdowns, matching `estimatePartTokens`.

### Removed

- **Dead code.** Removed the unused `TokenCounter` module, `validateRequest` and `tryParseJSONObject` from the message converter, and the duplicated `SkippedToolCall` interface in the tool-call aggregator.

## [0.5.1] - 2026-08-13

### Added

- **Muse Glimmer 30B support.** Added `meta/muse-glimmer-30b` with a 131,072-token context window, 32,768-token maximum output, vision input, tool calling, and reasoning efforts (`None` / `Low` / `Medium` / `High` / `XHigh`) sent via `reasoning_effort`.
- **Muse Glimmer model adapter.** Added model-specific request configuration (`temperature: 1`, `reasoning_effort` parameter format) and direct-content reasoning routing.

### Removed

- **Laguna XS 2.1 support.** Removed `poolside/laguna-xs-2.1` from the curated catalog, along with its model adapter, response control-marker sanitization, and related regression tests.

## [0.5.0] - 2026-07-29

### Added

- **Empty-stream recovery.** The provider now detects when a streamed completion finishes without surfacing any user-visible answer (`LanguageModelTextPart`) or tool call (`LanguageModelToolCallPart`). Fully empty streams (no reasoning, no content, no tool calls) are automatically retried up to two times within the existing attempt loop before failing.
- **`empty_stream` structured error.** New `EMPTY_STREAM` error kind in `ERROR_MESSAGES` (`src/api/errors.ts`) replaces the previous silent resolution that produced Copilot Chat's `Sorry, no response was returned` placeholder. The final message includes the model name, attempt count, whether reasoning was emitted, and the last observed `finish_reason`.
- **Visible-vs-thinking response tracking.** Introduced per-attempt `reportedVisibleContent` and outer `hasReportedVisibleContent`, distinct from `reportedContent`/`hasReportedContent`. Only text and tool-call parts count as a visible answer; thinking parts no longer mask an empty turn as success.
- **Outer tool-intent guard.** New `sawToolCallOverall` flag tracks any streamed, text-embedded, invalid, or incomplete tool call across attempts so suppressed-duplicate and invalid-tool turns are not misclassified as an empty stream.
- **Stream-end diagnostics.** `stream timing` and the new `stream finished` debug logs now record `reportedVisibleContent`, `sawReasoning`, `lastFinishReason`, `streamChunkCount`, `willRetryEmptyStream`, and `emptyStreamRetryCount`; a dedicated `emptyStreamRetry` log line is emitted on each empty-stream retry.

### Changed

- **Reasoning-only turns fail fast.** A turn that emits only `reasoning_content`/thinking with no answer or tool call (e.g. an NVIDIA NIM server-side stall mid-thinking) now raises `[EMPTY_STREAM]` immediately instead of being treated as a successful response. It is deliberately not multi-retried, to avoid compounding multi-minute stalls at `temperature: 0`.
- **Empty-stream retry scope.** The empty-stream retry condition requires `!sawReasoning && !sawToolCall && !reportedVisibleContent && !emittedToolCall`, keeping it independent of the network-error and invalid-tool-call retry paths.

### Fixed

- **Silent `no response` on aborted streams.** Aborted or empty NVIDIA NIM streams no longer resolve without output; they retry or surface a structured error so Copilot Chat always receives either content or a real failure.
- **Pre-existing lint failures.** Resolved 17 eslint errors across `src/provider/chat-provider.ts`, `src/api/errors.ts`, `src/provider/request-builder.ts`, and `tests/context-window-overflow.test.ts` (prettier formatting, `prefer-const`, and removal of dead `safetyMargin`/`requestBody` locals). `eslint src/ tests/ --quiet` now reports zero errors.

### Removed

- Deleted stale planning documents `CONTEXT_WINDOW_PLAN.md` and `CONTEXT_WINDOW_FIX_PLAN.md`, and the superseded `release-notes-0.4.10.md`.

### Tests

- Added empty-stream recovery coverage: a fully empty stream retries then throws `[EMPTY_STREAM]`, and a retry that returns content recovers cleanly.
- Updated reasoning-only stream tests to assert the new `[EMPTY_STREAM]` failure (single attempt, no multi-retry) while preserving thinking-part routing assertions.
- Verified TypeScript compilation, `eslint --quiet` (0 errors), and the full Jest suite (478 tests).

## [0.4.10] - 2026-07-27

### Added

- **Runtime context-limit store.** Server-reported context limits from HTTP 400 errors are now cached per model and API-key fingerprint. Subsequent requests automatically use `min(catalog, runtime)` as the effective budget, preventing repeated overflows without modifying the curated catalog.
- **Complete curated-model capability matrix.** Declared reasoning, tool-calling, vision, context-window, output-limit, and adapter behavior for every bundled NVIDIA NIM model.
- **Hardened model and credential infrastructure.** Added shared API-key resolution for provider groups and legacy secret storage, plus versioned model-cache ownership, migration, atomic persistence, refresh, and bounded LRU behavior.

### Changed

- **Exact NVIDIA context windows.** Updated the curated catalog with endpoint-reported limits, including 202,752 tokens for GLM 5.2, 524,288 for MiniMax M3, and 1,000,000 for Nemotron 3 Ultra; retained a 1,048,576-token window for Inkling, and invalidated stale model caches.
- **Model-card output limits.** Aligned `maxOutputTokens` with model-card specifications: DeepSeek V4 Flash/Pro 131,072, GLM 5.2 131,072, Step 3.7 Flash 262,144, Laguna XS 2.1 65,536.
- **Reliable streaming and tool execution.** Improved split SSE delta and function-name assembly, malformed and truncated tool-call repair, JSON Schema validation, type normalization, duplicate suppression, and tool-result conversion.
- **Abortable API lifecycle.** Centralized NVIDIA API errors and made retries, backoff, cancellation races, response-body cleanup, prompt locking, and rate-limit fallbacks cancellation-aware.
- **Accurate context accounting.** Corrected prompt compression, retry output limits, image and tool-result estimates, and actual-versus-estimated status-bar usage.
- **Lean reproducible packaging.** Standardized CI on npm and package only the minimal `jsonrepair` runtime dependency required by the extension.

### Fixed

- **Context-overflow parser mis-extraction.** The `"your messages resulted in N tokens"` NVIDIA NIM error format previously captured the reported maximum as the actual usage. A dedicated `resulted in` regex now extracts both values correctly.
- **Context-overflow retry loop.** Added a `hasRetriedContextOverflow` guard so the compact-and-retry path executes at most once per request, even if the retry also returns HTTP 400.
- **Structured overflow failure message.** Final context-overflow errors now include the model name, server-reported limit, and actual prompt token count for actionable diagnostics.
- **API-key isolation and fail-closed bindings.** Removed raw credentials from model metadata and normal logs; ambiguous or stale provider bindings no longer fall through to an unrelated key. Chat, summarization, and vision now use the same resolver.
- **Vision tool contribution.** Declared `nvidia_nim_analyze_image` in `contributes.languageModelTools`, so VS Code registers it before extension activation.
- **Current vision-model selection.** Refresh and cache updates can no longer leave vision requests bound to an obsolete model.

### Tests

- Added a public `/v1/models` metadata probe and calibrated context-window probes for 262,144, 500,000, and 1,048,576 tokens.
- Recorded live probe outcomes: confirmed 202,752 for GLM 5.2, 524,288 for MiniMax M3, and 1,000,000 for Nemotron 3 Ultra; Inkling and both DeepSeek V4 variants returned service errors, while Kimi K2.6 returned an account-level 404.
- Added parser tests for the `"resulted in"` error format across 202,752 / 262,144 / 524,288 / 1,000,000 limits, plus unrelated-400 rejection and `classifyApiError` integration.
- Added `ContextLimitStore` unit tests: round-trip, per-model isolation, API-key invalidation, and clear semantics.
- Synchronized catalog test expectations with updated model-card output limits.
- Expanded regression coverage for API-key resolution, model capabilities and refresh, request building, streaming adapters, tool parsing, cancellation, token accounting, summarization, and extension activation.
- Verified TypeScript compilation, formatting, packaging, all 475 Jest tests, isolated VSIX installation, and a real VS Code Extension Host activation smoke test.

## [0.4.9] - 2026-07-23

### Fixed

- **VSIX package size.** Excluded the development-only `.mimocode` directory from Marketplace packages, reducing the extension archive from roughly 12 MB to under 600 KB.

## [0.4.8] - 2026-07-23

### Added

- **Laguna XS 2.1 support.** Added `poolside/laguna-xs-2.1` with a 262,144-token context window, 16,384-token maximum output, and model-specific reasoning controls (`None` / `On`).
- **Laguna and Inkling model adapters.** Added model-specific request configuration and streaming response handling for reasoning, tool calls, and control markers.

### Fixed

- **Laguna responses were incorrectly hidden as thinking.** Plain content-only responses now render as assistant text when no separate reasoning stream is present.
- **Reasoning boundary parsing.** Preserved `<think>` blocks and orphaned `</think>` boundaries while preventing control markers from leaking into final answers.
- **Unavailable model errors.** NVIDIA `404` responses now identify the unavailable model and distinguish endpoint access problems from Copilot status indicators.

### Tests

- Added regression coverage for Laguna content-only responses, reasoning boundaries, model profiles, and unavailable-model API errors.

## [0.4.7] - 2026-07-17

### Added

- **Integration for `thinkingmachines/inkling`.** Added Inkling to the curated NVIDIA NIM model catalog with a 1,000,000-token context window, a configured 65,536-token maximum output, vision support, and tool calling.

### Changed

- **Model catalog cache refresh.** Bumped the model cache version so existing installations refresh their cached catalog and discover Inkling without requiring a manual reset.

## [0.4.6] - 2026-07-03

### Fixed

- **Reasoning Toggle for GLM-5.2.** Fixed a bug where enabling the reasoning switch on `z-ai/glm-5.2` caused the NVIDIA NIM API to fail with an empty response/error. Included `"clear_thinking": false` in the request's `chat_template_kwargs` to align with the official NVIDIA NIM API parameters.

## [0.4.5] - 2026-07-03

### Changed

- **Refactored `chat-provider.ts` code structure.** Extracted modular logic from the main provider file into dedicated classes to improve maintainability and testability:
  - Extracted request options construction, token limit handling, and parameter profiling to `NimRequestBuilder`.
  - Extracted streaming tool call schema matching, chunk buffering, and repair/aggregation logic to `ToolCallStreamAggregator` with lazy initialization.
  - Delegated picker information mapping logic entirely to `NvidiaModelDiscoveryService` in `discovery.ts`.
  - Cleaned up duplicate functions and unused imports inside `chat-provider.ts`.

## [0.4.4] - 2026-07-03

### Added

- **Integration for `z-ai/glm-5.2`.** Added full support for the new elite reasoning/agentic model `z-ai/glm-5.2`, featuring a 1,000,000 token context window and 128,000 token output capability.
- **Improved Stream Routing for GLM/DeepSeek.** Added a `contentStartedBeforeReasoning` tracking mechanism and a 150-character buffer to cleanly separate models that stream reasoning in `content` from those using a distinct `reasoning_content` delta field. This fixes a critical bug where GLM 5.2's initial response text was incorrectly routed to and trapped in the collapsible thinking block.

### Removed

- **GLM 5.1 Model.** Removed the obsolete `z-ai/glm-5.1` model from the whitelist and all tests.

## [0.4.3] - 2026-06-27

### Fixed

- **Reasoning leaked into chat mid-stream (DeepSeek, GLM, MiniMax, Nemotron).** When the NIM chat-template parser broke on code fences inside reasoning (common during long code-analysis tasks), the model's chain-of-thought would exit the thinking block and appear as plain English text in the chat — while the final answer still came in the user's language. Three independent fixes now keep reasoning inside the collapsible thinking block:
  - **Orphaned close-tag detection.** When the template breaks, it can leave a bare `</think>` or `</mm:think>` in `content` without the opening tag. This is now detected and used as a split point: everything before it is routed to `LanguageModelThinkingPart`, everything after is the answer.
  - **Pre-reasoning content routing.** When reasoning is enabled but `reasoning_content` has not yet appeared, untagged `content` is buffered as reasoning instead of being shown in chat. Once `reasoning_content` arrives (or an orphaned close tag is found), the buffer is flushed as a thinking part and subsequent content is treated as the answer.
  - **Code-fence balancing for thinking parts.** If a reasoning chunk ends on an unclosed ` ``` ` fence, the `LanguageModelThinkingPart` markdown would break and visually "escape" the thinking block. The fence parity is now tracked; the buffer is held until the fence closes (or force-closed with a synthetic ` ``` ` when the answer begins).
- **Status bar tooltip did not mark actual token counts.** The `*(actual)*` annotation was missing from the "Input Total" row when real `prompt_tokens` were available from the API.

### Added

- **Diagnostic stream chunk logging.** Under `NVIDIA_NIM_DEBUG=1`, each SSE chunk is logged with `reasoning_content` / `content` presence flags, head/tail previews, and `finish_reason` — making it possible to diagnose template-break leaks from the Output channel without guessing.

## [0.4.2] - 2026-06-27

### Fixed

- **MiniMax M3 and Kimi K2.6 were not streaming responses.** The entire response was buffered and only shown at the end of generation, leaving the user staring at an empty chat. Text now streams token-by-token in real time for all models.
- **Reasoning tokens were splitting the answer in half.** When the NIM API sends reasoning and content tokens in the same SSE chunk (common with MiniMax M3), reasoning could end up in the middle of the response. Reasoning is now always processed before content.
- **MiniMax M3 ignored the reasoning mode selection.** The reasoning parameter was sent in the wrong format, so the model could not see it and always fell back to adaptive mode. None, On, and Adaptive now work correctly.
- **Kimi K2.6 ignored the reasoning toggle.** The parameter was placed at the wrong level of the request, so the model never received it and always thought (or never thought) regardless of the user choice.
- **Response text was corrupted when the model mentioned think-tags in code.** If a model with `reasoning_content` (DeepSeek, MiniMax, GLM, Nemotron) quoted literal `<think>` or `<mm:think>` strings in its answer — for example when analyzing source code — the tag filter mistook them for real reasoning tags and tore the response apart. The tag filter is now disabled entirely for models that use `reasoning_content`; content passes through untouched. Models without `reasoning_content` (Kimi, StepFun) still get tag filtering as before.
- **MiniMax M3 reasoning was not displayed.** The model uses its own `<mm:think>`/`</mm:think>` tags, which were not recognized. They are now handled alongside `<think>`/`</think>`.

### Added

- **Adaptive reasoning mode for MiniMax M3.** A third option — **Adaptive** — is now available in the model dropdown alongside None and On. In adaptive mode, the model decides on its own whether to reason step-by-step based on query complexity.

## [0.4.0] - 2026-06-26

### Added

- **Token Breakdown in Status Bar**: After each response, the status bar now displays full context window utilization in `X/Y` format (e.g. `$(zap) Kimi K2.6: 25.5k/262.1k`). Hovering over the status bar item reveals a detailed Markdown tooltip with a per-category token breakdown table:
  - System Prompt, Tools (definitions), User Messages, Assistant Messages, Tool Calls, Tool Results, Images/Media, Input Total, Output (completion), and Total Used.
  - When actual `prompt_tokens` are available from the NVIDIA API, category estimates are proportionally scaled to match the real total (marked `*(actual)*`).
  - Context usage color indicators: warning background at >80%, error background at >95% of the context window.
- **Categorized Token Estimation**: New `estimateMessagesTokensByCategory` and `estimateToolsTokens` functions classify message content parts by role and type (text, tool calls, tool results, images, tool definitions), providing granular token attribution for the breakdown.
- **New Status Bar Icon**: Replaced the `$(copilot)` icon with `$(zap)` (lightning bolt) across all status bar states to avoid visual duplication with the Copilot icon.

### Fixed

- **`provideTokenCount` Token Undercounting**: The provider's `provideTokenCount` method previously only extracted text from `LanguageModelTextPart` and string `.value` fields; all other part types (`LanguageModelToolResultPart`, `LanguageModelToolCallPart`, text-mime `LanguageModelDataPart`, image parts) were counted as a flat 2 tokens regardless of size. This caused VS Code's context-window token breakdown to disappear for tool-heavy agent conversations. The method now reuses the converter's part-extraction helpers (`getTextPartValue`, `getDataPartTextValue`, `getToolResultTexts`, `getToolCallInfo`) to accurately estimate tokens across all content-array part types. A `try/catch` guard resolves to `0` on any error to prevent hanging VS Code's breakdown UI.
- **System Message Role Classification**: `estimateMessagesTokensByCategory` used a hardcoded `role === 0` check for system messages, but VS Code's internal `LanguageModelChatMessageRole.System` is `3` (from the proposed `languageModelSystem` API), not `0`. Fixed with a fallback logic matching `convertMessages`: any role that is not `User` (1) or `Assistant` (2) is classified as system, ensuring Copilot Chat's system prompt is correctly attributed in the breakdown.

### Changed

- **Status Bar Click Behavior**: Clicking the status bar item after a chat response no longer triggers model refresh (the `command` is set to `undefined`). Model refresh is still available via the Command Palette and the refresh lifecycle states (`showOk`, `showRefreshing`, `showError`).
- **`estimateMessagesTokens` Refactor**: Now delegates to `estimateMessageTokens` / `estimatePartTokens`, improving input token estimation accuracy for tool-heavy conversations in the context compression logic.

## [0.3.0] - 2026-06-25

### Added

- **Token Usage Status Bar**: After each response, the status bar shows real-time token usage (`$(copilot) Model: 1.2k→850`) with compact k/M formatting. The status bar is now also wired to model refresh (shows model count, refreshing spinner, and errors).
- **Auto-Fallback on Rate Limit**: When a model returns HTTP 429 (rate limited), the extension automatically retries with DeepSeek V4 Flash (the lightest model in the whitelist) and shows a notification. Prevents dead-end errors during heavy usage.
- **Streaming Retry on Network Error**: If a streaming connection drops mid-response (network error, ECONNRESET, socket failure) and no content was emitted yet, the extension retries up to 2 times with a system message asking the model to start over.
- **Context Compression via API Summarization**: Long conversations that exceed the model's context window are now automatically compressed instead of throwing a hard error. Old messages are summarized via a lightweight DeepSeek Flash API call, preserving key context (decisions, file paths, code references). Falls back to simple truncation if the summarization API call fails.

## [0.2.8] - 2026-06-25

### Added

- **Think-Tag Reasoning Capture**: Reasoning emitted inline within ` think... /think` tags (used by Kimi models) is now intercepted and natively rendered as `LanguageModelThinkingPart` collapsible thinking blocks, instead of being stripped and discarded. A shared `emitReasoning` helper now unifies handling of both `reasoning_content` deltas and ` think`-tag content.

## [0.2.7] - 2026-06-25

### Added

- **Dynamic Reasoning Effort Picker**: Added full support for configuring the reasoning effort directly via the VS Code Copilot Chat dropdown menu (`LanguageModelChatInformation.configurationSchema`). The dropdown intelligently updates its options based on the selected model:
  - **DeepSeek**: `None`, `High`, `Max`
  - **Nemotron**: `None`, `Medium`, `High`
  - **Kimi**, **MiniMax**, **GLM-5.1**: `None`, `On`
  - **Stepfun-3.7-flash**: Unconditionally reasons by default (no manual toggle required).
- **Native VS Code Reasoning UI**: Integrated the proposed `LanguageModelThinkingPart` API. When running in VS Code Insiders, the reasoning tokens (`reasoning_content`) emitted by the models will be captured and beautifully rendered as collapsible thinking blocks within the chat interface, instead of being dumped as raw text!
- **Advanced Payload Configuration**: Implemented `chat_template_kwargs` to seamlessly inject advanced reasoning parameters into the NVIDIA NIM REST payload. This properly supports complex models like DeepSeek, GLM, and MiniMax that require nested arguments.

### Changed

- Refined the default label for reasoning toggles: renamed "Default (Off)" to "None" across the entire codebase to reduce ambiguity and align with standard terminology.
- Simplified `Stepfun-3.7-flash` adapter by entirely removing the manual reasoning mode selectors to mirror upstream changes (the model automatically thinks without needing an explicit toggle).
- Streamlined `nvidia-nim.reasoningMode` workspace setting defaults to dynamically map to the appropriate first valid state (`none`) instead of hardcoding `default`.
- Bumped internal Node APIs and updated types to handle the experimental `languageModelThinkingPart` API proposals in `package.json`.

### Fixed

- **GLM-5.1 & MiniMax-M3 Crashes**: Fixed a critical `400 Bad Request` validation error (`Unsupported parameter(s): enable_thinking`) by correctly routing their reasoning config options through `chat_template_kwargs` rather than injecting it at the root of the API payload.
- **DeepSeek Argument Compatibility**: Corrected DeepSeek's `thinking` and `reasoning_effort` API mapping. Now properly nests these parameters inside `chat_template_kwargs` so the NIM backend successfully activates DeepSeek-V4's advanced reasoning capabilities without throwing validation errors.

## [0.2.6] - 2026-06-25

### Added

- Enabled experimental `LanguageModelThinkingPart` in `package.json`'s `enabledApiProposals` to prepare for native reasoning token rendering in VS Code Insiders.

### Changed

- Forced a version bump to bypass aggressive VS Code local VSIX caching. This ensures users installing the latest build actually receive the updated streaming code.

## [0.2.5] - 2026-06-25

### Added

- Introduced explicit reasoning capabilities for **GLM-5.1**.

### Removed

- **Massive Codebase Refactoring**: Completely purged all non-core, outdated, or experimental model adapters to heavily streamline the provider. We have officially dropped support for:
  - Mistral / Mixtral (all variants)
  - Qwen (all variants)
  - Phi (all variants)
  - Yi (all variants)
  - Gemma
  - Llama-4 Scout
  - Older Nemotron iterations (Nemotron 4, Nemotron Ultra)
- The extension now strictly focuses on maintaining high-quality integrations for exactly 6 core reasoning models: **DeepSeek**, **Nemotron**, **Kimi**, **MiniMax**, **Stepfun**, and **GLM**.

## [0.2.4] - 2026-06-25

### Added

- Implemented the foundational infrastructure to support the new `configurationSchema` property within the VS Code API. This allows model providers to inject custom dropdown selectors into the VS Code Copilot Chat UI.
- Dynamically mapped adapter configurations (`supportedReasoningModes`) to the VS Code UI schema properties.

## [0.2.3] - 2026-06-25

### Fixed

- Fixed internal test suite failures and updated `BaseModelAdapter` mocks to verify `applyReasoningMode` integration.
- Corrected payload merging logic to ensure temperature and reasoning options don't conflict.

## [0.2.2] - 2026-06-25

### Added

- Created the `applyReasoningMode` abstract method in the base adapter interface to enforce unified reasoning configurations.
- Hooked up `DeepSeek`, `Kimi`, `MiniMax`, and `Nemotron` to correctly respond to the newly injected reasoning modes (`default`, `on`, `low`, `medium`, `high`, `max`).

## [0.2.1] - 2026-06-25

### Added

- Added a fallback workspace configuration property: `nvidia-nim.reasoningMode`. If a model doesn't explicitly pass a UI configuration via the dropdown, it will gracefully fallback to the workspace default setting.

## [0.2.0] - 2026-06-25

### Added

- **Major Feature Initialization**: Began implementing robust support for Model Reasoning (Thinking) configurations.
- Added the `nvidia-nim.showReasoning` workspace setting to allow users to expose hidden `<think>`/`reasoning_content` tokens directly into the chat stream for debugging or deeper analysis.

## [0.1.23] - 2026-04-29

### Changed

- Reduced chat hot-path overhead by collapsing message conversion into a single content pass and by avoiding no-op copies in the Kimi reasoning-content workaround.
- Deferred tool parsing state construction until a response actually needs tool handling, reducing unnecessary per-request work on plain text chats.
- Expanded debug stream timing logs with request-preparation and lazy tool-parsing initialization durations so latency tuning can distinguish setup cost from first-token delay.

## [0.1.22] - 2026-04-26

### Added

- Model profiles for Mistral/Mixtral, Qwen, Phi, Yi, and Gemma model families with per-family temperature defaults and tool-use system messages.
- Known model display-name overrides for Llama-4 Scout, Nemotron 4, Nemotron Ultra, Mistral Large, Mixtral 8x22B, Qwen 2.5 (72B/Coder 32B), Phi 3.5 Mini, Yi Large, and Gemma 2.
- Expanded VS Code mock for better test coverage (EventEmitter, CancellationError, Disposable, etc.).

### Changed

- Model-profile matching uses word-boundary regex instead of naive `includes()` to avoid false matches.
- Image analysis requests now use `fetchWithRetry` and include a User-Agent header.
- Token estimation is now character-type-aware (CJK vs. Latin) for better accuracy while retaining a safety margin.
- Unrecognized message parts log via the debug channel instead of `console.warn`.

## [0.1.21] - 2026-04-26

### Fixed

- Stop leaking split or truncated DSML and text-embedded tool-control markers into streamed chat text.
- Treat malformed text-embedded tool calls as invalid calls so the provider retries once with corrective guidance instead of echoing raw control tokens or silently dropping them.
- Prefer required-argument retry and fallback guidance when the model emits multiple invalid tool calls in a single response.

## [0.1.20] - 2026-04-26

### Fixed

- Exclude local development-only files such as `.venv`, tests, docs, and source TypeScript from the
  published VSIX so Marketplace installs only ship the runtime extension payload.

## [0.1.19] - 2026-04-26

### Fixed

- Retry NVIDIA model responses once when they emit a required-argument tool call such as
  `read_file` with an empty JSON object, so Copilot Chat can recover instead of immediately
  surfacing a retry error to the user.

## [0.1.18] - 2026-04-26

### Fixed

- Correctly treat VS Code's groupless provider resolution as groupless when the extension host
  passes `configuration: undefined`. This prevents the legacy `nvidia-nim/<model>` model set from
  being re-registered and shown alongside `nvidia-nim/NVIDIA NIM/<model>` in Manage Models.

## [0.1.17] - 2026-04-26

### Fixed

- Stop advertising the legacy groupless NVIDIA NIM model set now that the named provider group is
  restored. This removes the duplicate `nvidia-nim/<model>` and `nvidia-nim/NVIDIA NIM/<model>`
  rows from VS Code Manage Models.
- Keep the named NVIDIA NIM group working with either its configured API key or the legacy
  SecretStorage key fallback.

## [0.1.16] - 2026-04-26

### Fixed

- Treat VS Code provider-group resolutions that only include `configuration` as provider-group
  calls, so the NVIDIA row can resolve models even when VS Code does not pass a string group name.
- Keep the duplicate-picker guard from resetting during those configuration-only group calls.

## [0.1.15] - 2026-04-26

### Fixed

- Restore legacy groupless NVIDIA NIM model identifiers such as `nvidia-nim/<model>` so stale VS
  Code model selections remain backed by the NVIDIA provider instead of falling back to Copilot.
- Keep named NVIDIA NIM provider-group models resolvable while hiding them from the picker when the
  groupless legacy entries are already visible, preventing duplicate selectable rows.

## [0.1.14] - 2026-04-26

### Fixed

- Restore broken NVIDIA NIM Manage Models entries that exist without an `apiKey` by falling back to
  the legacy SecretStorage API key for named provider groups.
- Stop hiding duplicate provider groups by returning an empty model list. Duplicate model IDs now
  remain resolvable for existing chats but are marked non-selectable so the model picker does not
  show duplicate rows.
- Reintroduce one-time legacy key migration to avoid repeatedly creating or touching VS Code model
  groups on every startup.
- Filter obvious non-chat NVIDIA catalog entries and exact duplicate model IDs from the picker cache.

## [0.1.13] - 2026-04-27

### Fixed

- **Duplicate model display (root cause fixed)**: Replaced the API-key-based duplicate guard with a
  per-resolution-cycle flag. VS Code calls `provideLanguageModelChatInformation` once per provider
  group per cycle; the extension now returns models only for the first group call in each cycle and
  suppresses all subsequent calls — regardless of whether those groups share the same API key or use
  different keys. This eliminates the duplicate model picker entries that persisted through v0.1.11
  and v0.1.12.
- **Restore Manage Models entry on startup**: Reverted the one-time migration guard introduced in
  v0.1.12. `migrateLanguageModelProviderGroup` now runs on every startup when a legacy API key is
  present, so the NVIDIA NIM entry in VS Code's Manage Models is automatically recreated if it was
  accidentally removed.

## [0.1.12] - 2026-04-27

### Fixed

- **Duplicate model display (root cause)**: Legacy API key migration is now performed only once
  per installation. Previously the migration ran on every startup, which could create multiple
  NVIDIA NIM provider groups in VS Code's Manage Models system and cause every model to appear
  twice in the model picker.
- **Diagnostic logging**: The NVIDIA NIM output channel now logs each VS Code model resolution
  call with its call number and result count. When a duplicate provider group is detected, a
  actionable warning is written to the output channel explaining how to remove the extra entry
  via VS Code Settings → Manage Models.

### How to diagnose remaining duplicate models

Open the NVIDIA NIM output channel (`View → Output → NVIDIA NIM`) and look for lines starting
with `[NVIDIA NIM] resolution:`. A `⚠️ duplicate provider group detected` message means VS Code
is still invoking your provider more than once with the same API key. Open VS Code Settings
(⌘,), search "Manage Models", find NVIDIA NIM, and remove the extra entry.

## [0.1.11] - 2026-04-26

### Fixed

- Suppress duplicate model picker entries when multiple configured NVIDIA NIM provider groups use
  the same API key.

## [0.1.10] - 2026-04-25

### Fixed

- Avoid duplicate NVIDIA NIM model picker entries by only returning models for VS Code provider
  groups that supply an API key configuration.
- Keep legacy API keys available for migration and chat fallback without advertising a second
  unconfigured copy of every model.

## [0.1.9] - 2026-04-25

### Fixed

- Mark NVIDIA NIM models as user-selectable so Copilot Chat's model picker does not filter them out.
- Treat missing NVIDIA `/models` tool-calling metadata as unknown/supported instead of unsupported, so
  chat models are still available when Copilot Chat is in Agent mode.
- Refresh stale normalized model caches when VS Code model settings provide an API key, ensuring older
  caches written before this picker metadata fix are upgraded.

## [0.1.8] - 2026-04-25

### Fixed

- Automatically migrate API keys saved by the legacy `NVIDIA NIM: Manage NVIDIA NIM API Key`
  command into VS Code's language model provider group, so Copilot Chat's model picker resolves
  NVIDIA NIM models instead of only showing the provider in settings.
- Keep the legacy SecretStorage key as a fallback while wiring it into VS Code's model configuration
  flow.

## [0.1.7] - 2026-04-25

### Fixed

- Add the VS Code language model provider configuration schema for the NVIDIA NIM API key.
- Read API keys supplied by VS Code model settings when resolving picker models and chat requests.
- Remove the deprecated model provider `managementCommand` contribution so VS Code can create a
  configured NVIDIA NIM model group.

## [0.1.6] - 2026-04-25

### Fixed

- Fetch NVIDIA NIM models on demand when the Copilot Chat model picker asks for models before the
  background refresh has populated the cache.

## [0.1.5] - 2026-04-25

### Fixed

- Clear stale cached models when NVIDIA NIM `/models` successfully returns an empty list.
- Treat non-array persisted model cache values as malformed and return no picker models.
- Update image-analysis helper comments to reflect cached vision-model selection rather than fallback behavior.

## [0.1.4] - 2026-04-25

### Fixed

- Removed the copied OpenCode Go fallback model catalog. The model picker now relies on models
  discovered from NVIDIA NIM `/models` and returns no models until a normalized NVIDIA model cache
  exists.
- Updated README and Marketplace metadata so the extension no longer advertises copied OpenCode Go
  model names.

## [0.1.3] - 2026-04-25

### Added

- NVIDIA NIM Copilot Chat provider.
- Dynamic model discovery from `https://integrate.api.nvidia.com/v1/models`.
- OpenAI-compatible streaming chat completions through NVIDIA NIM.
- Tool calling and vision capability gating based on normalized NVIDIA model metadata.
- Secure NVIDIA API key storage via VS Code SecretStorage.
- Commands for managing the API key, refreshing models, and opening debug logs.

### Changed

- Project was rebranded from the reference implementation to NVIDIA NIM.
