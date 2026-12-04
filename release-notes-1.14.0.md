# v1.14.0 — Inkling 2 Small and Laguna XS 2.1

This release adds Inkling 2 Small and Laguna XS 2.1 to the model picker, along with two small fixes for reasoning mode labels and sampling settings.

## New Models

* **Inkling 2 Small.** Thinking Machines Lab's multimodal model (594B total, 17B active parameters) is now available in the model picker: 1M-token context window, up to 131,072 output tokens, tool calling, and image input. It is suited for long-horizon agentic coding, multi-step reasoning, and tool-heavy workflows. Reasoning effort can be set to `Low`, `Medium`, `High`, `XHigh`, or `Max` (`None` maps to `Low`). NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be chosen as a backup, vision backup, or summarization model in the VS Code Settings UI or `settings.json`.
* **Laguna XS 2.1.** Poolside's compact 33B/3B-active coding model is back in the model picker: 262K-token context window, up to 65,536 output tokens, and tool calling for fast agentic coding and terminal workflows. It is text-only, so prompts with images automatically fail over to your vision backup model. Reasoning can be switched between `None` (off for instant replies) and `On`. It can also be chosen as a backup or summarization model in the VS Code Settings UI or `settings.json`.

## Fixes

* **Consistent `XHigh` label in the model picker.** The `XHigh` reasoning mode now displays as `XHigh` instead of `Xhigh`.
* **Safer Top-P setting.** Setting `nvidia-nim.generation.topP` to `0` in the VS Code Settings UI or `settings.json` is now clamped to `0.01` instead of being rejected by NVIDIA NIM.

## Install / Update

Install from the Visual Studio Marketplace, update through the Extensions view in VS Code, or install from the `nvidia-nim-agent-1.14.0.vsix` package.
