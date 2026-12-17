# Model Guide & Reasoning

Overview of curated NVIDIA NIM models, capability matrix, model characteristics, and thinking blocks.

---

## Model Comparison Matrix

| Model | Picker Name | Intelligence Index | Context Limit | Max Output | Reasoning Modes | Vision | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| **Kimi K3.1 Pro** | `Kimi K3.1 Pro` | **46** | 1,048,576 | 65,536 | `None`, `Low`, `High`, `Max` | Yes | Long-context agentic coding, repo-scale reasoning, image input |
| **Inkling 2 Small** | `Inkling 2 Small` | **31** | 1,048,576 | 131,072 | `Low` to `Max` | Yes | Multimodal MoE for long-horizon agentic coding, reasoning, and tool use |
| **MiniMax M3.1 Flash** | `MiniMax M3.1 Flash` | **29** | 262,144 | 65,536 | `Low` to `Max` | Yes | Fast multimodal MoE for agentic coding and visual input |
| **Step 5 Preview** | `Step 5 Preview` | **29** | 1,048,576 | 262,144 | Always on | Yes | StepFun preview with tools and image input |
| **GLM 5.3 Flash** | `GLM 5.3 Flash` | **28** | 1,048,576 | 131,072 | `Low`, `High`, `Max` | Yes | Fast multimodal reasoning, code generation, instant response in `Low` |
| **Qwen 4 35B A3B** | `Qwen 4 35B A3B` | **25** | 1,048,576 | 131,072 | `None`, `Low`, `High`, `XHigh` | Yes | Compact 35B/3B-active multimodal MoE for agentic coding, reasoning, and tool use |
| **Inkling 2 Mini** | `Inkling 2 Mini` | **20** | 1,048,576 | 131,072 | `Low` to `Max` | Yes | Compact looped multimodal MoE for fast agentic coding, reasoning, and tool use |
| **Nemotron 3.5 Super VL** | `Nemotron 3.5 Super VL` | **14** | 1,048,576 | 131,072 | `None`, `Low`, `High` | Yes | Coding, tools, and image input; default vision fallback |
| **Nemotron 3 Ultra** | `Nemotron 3 Ultra` | **12** | 1,000,000 | 32,768 | `None`, `Medium`, `High` | No | Heavy multi-step reasoning, system design, enterprise docs |
| **Nemotron 3.5 Lightning** | `Nemotron 3.5 Lightning` | **6** | 1,000,000 | 32,768 | `None`, `Medium`, `High`, `XHigh` | No | Fast agentic turns; default text fallback and summarizer |
| **Laguna XS 2.1** | `Laguna XS 2.1` | N/A | 262,144 | 65,536 | `None`, `On` | No | Fast 33B/3B-active MoE for agentic coding and terminal workflows |

Intelligence Index values are from the Artificial Analysis Intelligence Index v5 (checked 2026-11-07; Inkling 2 Small checked 2026-12-04; Inkling 2 Mini checked 2026-12-11; Qwen 4 35B A3B checked 2026-12-17).

---

## Per-Model Notes

**Kimi K3.1 Pro.** Moonshot AI's successor to Kimi K3: a 2.8T/104B-active MoE with 1M context, tool calling, and image input. The extension caps output at 65,536 tokens. Reasoning shows in the Thinking block. Reasoning: `None` (off), `Low`, `High`, `Max`. NVIDIA accepts up to 10 images per conversation, so older images past that are replaced with a short note.

**Inkling 2 Small.** Thinking Machines Lab's multimodal MoE model (594B total, 17B active) with 1M context, up to 131,072 output tokens, tool calling, and image input. Reasoning shows in the Thinking block at the selected effort level (`Low`, `Medium`, `High`, `XHigh`, `Max`; default `High`). Because the model still reasons on system-prompted and tool turns even when told not to, `None` maps to `Low`. NVIDIA accepts up to 4 images per conversation, so older images past that are replaced with a short note.

**Inkling 2 Mini.** Thinking Machines Lab's compact looped multimodal MoE model (26.4B total, 3.4B active / 5.4B effective active across its three loop passes) with 1M context, up to 131,072 output tokens, tool calling, and image input. Output shares the 1M window with input, so the extension caps output at 131,072 tokens. Reasoning shows in the Thinking block at the selected effort level (`Low`, `Medium`, `High`, `XHigh`, `Max`; default `High`). Because the model still reasons even when given `none`, `None` maps to `Low`. NVIDIA accepts up to 4 images per conversation, so older images past that are replaced with a short note.

**GLM 5.3 Flash.** Fast multimodal reasoning model with 1M context and up to 131,072 output tokens. Reasoning: `Low` (instant answer), `High`, `Max`.

**Nemotron 3.5 Super VL.** Default vision fallback model. Vision-language successor to Nemotron 3 Super: 120B/12B-active MoE with image input, 1M context, and up to 131,072 output tokens. Reasoning: `None` (off), `Low` (reasoning capped at 8,192 tokens, or half the output limit if that is smaller), `High` (no cap). NVIDIA's own low-effort switch has no effect on this model, so `Low` uses a reasoning budget instead. Tool calls, including several in parallel, work natively.

**Nemotron 3.5 Lightning.** Default text fallback and summarization model. Compact 30B/3B-active MoE for fast agentic turns. 1M context, up to 32,768 output tokens. Reasoning: `None`, `Medium`, `High`, `XHigh`; defaults to `Medium` because reasoning shares the answer's token budget. Text-only; vision requests fail over to `fallback.visionModel`.

**Step 5 Preview.** StepFun's 600B/27B-active preview model for agentic coding and professional work, with 1M context, tools, and image input. The model card allows output up to the full 1M context, but output and input share that window, so the extension caps output at 262,144 tokens and keeps about 775K for the conversation. It always reasons, and the reasoning shows in the Thinking block. There is no Reasoning Mode to pick: NVIDIA accepts effort levels for it but they make no difference, and switching thinking off moves the reasoning into the answer text instead of stopping it. Preview models can be withdrawn on short notice.

**MiniMax M3.1 Flash.** Native multimodal MoE model (428B total, 23B active) with a 262,144-token context window on NVIDIA NIM, up to 65,536 output tokens, tool calling, and image input. Thinking is adaptive: on trivial turns it can answer directly, and on harder turns it reasons in the Thinking block at the selected effort level (`Low`, `Medium`, `High`, `XHigh`, `Max`).

**Qwen 4 35B A3B.** Alibaba's multimodal MoE model (35B MoE / 3B active, ~56.8B total with n-gram embeddings and MTP) with 1M context shared between input and output, tool calling, and image input. The extension caps output at 131,072 tokens and keeps the rest for the conversation. Reasoning shows in the Thinking block at the selected effort level: `None` (off), `Low`, `High` (default), or `XHigh`. NVIDIA accepts up to 4 images per conversation, so older images past that are replaced with a short note.

**Laguna XS 2.1.** Poolside's compact 33B/3B-active MoE model for agentic coding and terminal workflows, with a 262,144-token context window, up to 65,536 output tokens, and native tool calling. Text-only; vision requests fail over to `fallback.visionModel`. Reasoning is a binary switch: `None` (off, direct answers) or `On` (default, isolated in the Thinking block).


---

## Reasoning (Thinking) Blocks

### Collapsible Thinking Blocks

Curated reasoning models (such as Kimi K3.1 Pro, Inkling 2 Small, Nemotron 3.5 Super VL, and GLM 5.3 Flash) produce an internal stream of logical thought before the final answer. The extension filters `<thought>`, `<think>`, `<mm:think>`, and `[THINK]` tags and renders them via VS Code's `LanguageModelThinkingPart`. In Copilot Chat you see a collapsible **Thinking...** bar; click to expand and read the step-by-step reasoning, or leave it collapsed to focus on the response.

### Controlling Reasoning Effort

Reasoning is on by default: `High` for most models, `Medium` on Nemotron 3.5 Lightning, and `On` on Laguna XS 2.1. You can change it in two ways:

1. Per model: choose **Reasoning Mode** next to the model in the Copilot model picker. This choice wins over the setting.
2. As the default for all models: `nvidia-nim.reasoning.mode` in the VS Code Settings UI or `settings.json`. It becomes the preselected Reasoning Mode in the picker. A model without that mode uses its closest one, and once you set it, it applies to Lightning too.

Summaries of long conversations and image analysis run with reasoning off whenever the model supports it, so their short replies are not used up by thinking. Models that cannot switch reasoning off completely (Step 5 Preview, MiniMax M3.1 Flash, Inkling 2 Small, and Inkling 2 Mini) automatically get a larger output budget for those calls, though models that can turn reasoning off (like Nemotron 3.5 Lightning, Laguna XS 2.1, or Qwen 4 35B A3B) stay faster choices for `nvidia-nim.context.summarizationModel`.

