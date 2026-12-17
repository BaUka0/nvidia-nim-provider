# v1.16.0 — Qwen 4 35B A3B and Mistral Large 4 Removal

This release adds Qwen 4 35B A3B to the model picker and removes Mistral Large 4 after its retirement by NVIDIA.

## New Models

* **Qwen 4 35B A3B.** Alibaba's compact multimodal MoE model (35B MoE / 3B active parameters, ~56.8B total with n-gram embeddings and multi-token prediction) is now available in the model picker: 1M-token context window, up to 131,072 output tokens, tool calling, and image input. It is suited for fast everyday agentic coding, reasoning, and tool use. Reasoning effort can be set to `None` (off), `Low`, `High` (default), or `XHigh`. NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be chosen as a backup, vision backup, or summarization model in the VS Code Settings UI or `settings.json`.

## Removed Models

* **Mistral Large 4.** NVIDIA retired Mistral Large 4 on December 15, 2026, and it is no longer available on NVIDIA NIM. It has been removed from the model picker and settings lists. If Mistral Large 4 was set as your backup, vision backup, or summarization model, the default model is used instead; choose another model in the VS Code Settings UI or `settings.json` if you prefer.

## Install / Update

Install from the Visual Studio Marketplace, update through the Extensions view in VS Code, or install from the `nvidia-nim-agent-1.16.0.vsix` package.
