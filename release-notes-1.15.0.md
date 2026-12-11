# v1.15.0 — Inkling 2 Mini and Mistral Large 4 Retirement Notice

This release adds Inkling 2 Mini to the model picker and shows NVIDIA's upcoming retirement countdown for Mistral Large 4.

## New Models

* **Inkling 2 Mini.** Thinking Machines Lab's compact multimodal model (26.4B total, 3.4B active / 5.4B effective active parameters across its three loop passes) is now available in the model picker: 1M-token context window, up to 131,072 output tokens, tool calling, and image input. It is suited for fast everyday agentic coding, multi-step reasoning, and tool use. Reasoning effort can be set to `Low`, `Medium`, `High`, `XHigh`, or `Max` (`None` maps to `Low`). NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be chosen as a backup, vision backup, or summarization model in the VS Code Settings UI or `settings.json`.

## Deprecations

* **Mistral Large 4 retirement countdown.** NVIDIA retires Mistral Large 4 on December 14, 2026 (with shutdown on December 15, 2026). The model picker now displays a countdown next to its name and a warning banner with the retirement date in Local chat sessions. If Mistral Large 4 is configured as your backup, vision backup, or summarization model, switch to another model in the VS Code Settings UI or `settings.json` before then.

## Install / Update

Install from the Visual Studio Marketplace, update through the Extensions view in VS Code, or install from the `nvidia-nim-agent-1.15.0.vsix` package.
