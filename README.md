# NVIDIA NIM Agent for VS Code

<div align="center">

[![Install](https://img.shields.io/badge/Install-Marketplace-007ACC?style=flat&logo=visual-studio-code&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=neuraldock.nvidia-nim-agent)
[![Version](https://img.shields.io/badge/Version-1.15.0-76B900?logo=nvidia&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=neuraldock.nvidia-nim-agent)
[![Documentation](https://img.shields.io/badge/Docs-Configuration_Guide-green?style=flat&logo=markdown&logoColor=white)](docs/README.md)
[![GitHub Copilot](https://img.shields.io/badge/GitHub_Copilot-Chat_Native-181717?style=flat&logo=githubcopilot&logoColor=white)](https://github.com/features/copilot)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/baurzhanbissanov)

Direct access to NVIDIA NIM reasoning models inside GitHub Copilot Chat. No proxy servers in between.

[Install](https://marketplace.visualstudio.com/items?itemName=neuraldock.nvidia-nim-agent) • [Documentation](docs/README.md) • [Contributing](CONTRIBUTING.md) • [Supported Models](#supported-models) • [Quick Start](#quick-start) • [FAQ](#frequently-asked-questions) • [Commands](#extension-commands)

<br/>

<img src="images/demo.gif" alt="NVIDIA NIM Agent in VS Code Copilot: Nemotron 3.5 Lightning writes a TypeScript BST balancer" width="800" />

</div>

NVIDIA provides free API on [build.nvidia.com](https://build.nvidia.com/models). You can run Kimi, Inkling, Laguna, Nemotron, GLM, Qwen, and MiniMax directly inside Copilot without any monthly provider subscription.

---

## Why NVIDIA NIM Agent?

The extension routes Copilot Chat to NVIDIA NIM models with automatic failover, reasoning controls, agent-mode tool support, and a status bar that shows live token use.

---

## Key Features

**Reasoning controls.** Collapsible thinking blocks via VS Code's `LanguageModelThinkingPart`, plus per-turn effort control from `None` to `Max` in the Copilot model dropdown.

**Failover.** When the active model returns 429, 404, 410, an empty stream, or a timeout, the same prompt is rerouted to a backup. A configurable `fallback.priorityList` is tried first; text requests fall back to Nemotron 3.5 Lightning and image requests to Nemotron 3.5 Super VL by default. The next turn retries the original model, unless NVIDIA has retired it (HTTP 410): a retired model is skipped and hidden from the picker for the rest of the session.

**Repetition guard.** Detects degenerate "Let me fix..." output loops mid-stream and ends the turn cleanly instead of spinning forever.

**Tool calls.** A single streaming tag-stack XML scanner handles OpenAI JSON, XML control blocks, and Hermes/Anthropic-style tags. Malformed arguments are auto-repaired through `jsonrepair`, and a call repeated with identical arguments more than `tools.maxConsecutiveIdenticalCalls` times in one task (default 4) is dropped as a loop.

**Context auto-compaction.** Long sessions get compacted in the background by a dedicated model so you don't hit `HTTP 400 Context Window Exceeded`.

**Status bar & diagnostics.** Token utilization in the status bar, prompt/completion counts in Copilot's context window widget, and millisecond TTFT logs when debug logging is on.

---

## Supported Models

The extension connects to official NVIDIA NIM endpoints (`https://integrate.api.nvidia.com/v1`) and ships per-model adapters.

| Model | Intelligence Index | Context Window | Reasoning Modes | Tools | Vision | Notes |
| :--- | :---: | :---: | :--- | :---: | :---: | :--- |
| **Kimi K3.1 Pro** | **46** | 1M | `None`, `Low`, `High`, `Max` | Yes | Yes | Long-context agentic coding and repo-scale reasoning |
| **Inkling 2 Small** | **31** | 1M | `Low` to `Max` | Yes | Yes | Multimodal MoE for long-horizon agentic coding and tool use |
| **MiniMax M3.1 Flash** | **29** | 262K | `Low` to `Max` | Yes | Yes | Fast multimodal MoE for agentic coding and visual input |
| **Step 5 Preview** | **29** | 1M | Always on | Yes | Yes | StepFun preview; reasoning cannot be turned off |
| **GLM 5.3 Flash** | **28** | 1M | `Low`, `High`, `Max` | Yes | Yes | Fast multimodal reasoning, code generation, instant response in `Low` |
| **Qwen 4 35B A3B** | **25** | 1M | `None`, `Low`, `High`, `XHigh` | Yes | Yes | Compact 35B/3B-active multimodal MoE for agentic coding, reasoning, and tool use |
| **Inkling 2 Mini** | **20** | 1M | `Low` to `Max` | Yes | Yes | Compact looped multimodal MoE (26.4B/5.4B effective) for fast agentic coding and tool use |
| **Nemotron 3.5 Super VL** | **14** | 1M | `None`, `Low`, `High` | Yes | Yes | Coding, tools, and image input; default vision fallback |
| **Nemotron 3 Ultra** | **12** | 1M | `None`, `Medium`, `High` | Yes | No | Heavy multi-step reasoning, technical docs |
| **Nemotron 3.5 Lightning** | **6** | 1M | `None`, `Medium`, `High`, `XHigh` | Yes | No | Fast agentic turns; default text fallback and summarizer |
| **Laguna XS 2.1** | N/A | 262K | `None`, `On` | Yes | No | Fast 33B/3B-active MoE for agentic coding and terminal workflows |

Intelligence Index values are from the Artificial Analysis Intelligence Index v5 (checked 2026-11-07; Inkling 2 Small checked 2026-12-04; Inkling 2 Mini checked 2026-12-11; Qwen 4 35B A3B checked 2026-12-17).

Reasoning is on by default: `High`, `Medium` on Nemotron 3.5 Lightning, or `On` on Laguna XS 2.1. Step 5 Preview always reasons and has no Reasoning Mode. Change it per model with Reasoning Mode in the model picker, or for all models with `nvidia-nim.reasoning.mode`. Copilot agent sessions offer the reasoning level as well; Context Size is available in local chat sessions only.

---

## Documentation & Settings

The full `settings.json` reference, failover policies, network parameters, and agentic tool configuration live in the dedicated guide:

[Full Documentation & Configuration Guide (docs/README.md)](docs/README.md)

---

## Quick Start

### 1. Install

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=neuraldock.nvidia-nim-agent), or
- Quick Open (`Ctrl + P` / `Cmd + P`): `ext install neuraldock.nvidia-nim-agent`

### 2. Requirements

- VS Code `1.125.0` or later
- GitHub Copilot, installed and signed in
- An NVIDIA NIM API key (free credits at [build.nvidia.com](https://build.nvidia.com/models))

### 3. Configure Your API Key

1. Open Copilot Chat (`Ctrl + Alt + I` / `Cmd + Alt + I`).
2. Click the model selector dropdown, then **Manage Models**, then **NVIDIA NIM**.
3. Paste your key (`nvapi-...`).

Alternatively, run `NVIDIA NIM: Manage NVIDIA NIM API Key` from the Command Palette.

### 4. Start Chatting

Pick any NVIDIA NIM model in Copilot Chat or Copilot Agent Mode.

### 5. Copilot Agent Sessions and the Agents Window

NVIDIA NIM models also work in chat sessions run by the **Copilot** harness (VS Code's agent host), both in the regular chat view and in the separate **Agents window** (VS Code 1.145 or later). These sessions differ from Local ones; see [Copilot vs Local Chat Sessions](docs/troubleshooting.md#copilot-vs-local-chat-sessions).

The agent host offers extension models only when BYOK models are enabled. VS Code 1.145 turns this on by default. On older builds:

1. Open `settings.json` (`Preferences: Open User Settings (JSON)` in Command Palette).
2. Add:
   ```json
   "chat.agentHost.byokModels.enabled": true
   ```

If NVIDIA NIM models are missing from the model picker in the Agents window, allow the extension there in `settings.json`:

```json
"extensions.supportAgentsWindow": {
  "neuraldock.nvidia-nim-agent": true
}
```

Recommended settings for heavy agent sessions:

* **Recommended Models:** `moonshotai/kimi-k3.1-pro` or `z-ai/glm-5.3-flash` for multi-step reasoning and deep codebase context.
* **TTFT Timeout:** Set `"nvidia-nim.fallback.firstTokenTimeoutSeconds": 120` (or `180`) to allow NVIDIA NIM time for KV-cache prefill on large prompts with multiple MCP tools.
* **Idle Watchdog:** `"nvidia-nim.network.streamIdleTimeout": 120` (or `180`) ensures stalled streams are cleanly aborted and failed over.
* **Failover Restarts:** `"nvidia-nim.fallback.maxChainRestarts": 2` automatically retries the model chain with backoff if upstream endpoints hit transient 503/529 overload.

---

## Extension Commands

Open the Command Palette (`Ctrl + Shift + P` / `Cmd + Shift + P`).

| Command | Identifier | Description |
| :--- | :--- | :--- |
| Manage API Key | `nvidia-nim.manage` | Store or update your NVIDIA NIM API key in OS SecretStorage. |
| Refresh Models | `nvidia-nim.refreshModels` | Re-sync the available model list and invalidate the local cache. |
| Toggle Debug Logging | `nvidia-nim.toggleDebugLogging` | Toggle verbose diagnostic logs. |
| Open Debug Log | `nvidia-nim.openDebugLog` | Open the NVIDIA NIM Output channel. |

---

## Privacy & Security

All requests go directly from your VS Code client to the official NVIDIA NIM API at `https://integrate.api.nvidia.com/v1`. There are no third-party telemetry endpoints or proxy gateways. The API key is encrypted in VS Code's OS-level `SecretStorage`. The extension stores no chat logs, file contents, or personal credentials.

---

## Frequently Asked Questions

**Q: Do I need a paid NVIDIA subscription?**

**A:** No. NVIDIA provides free API on [build.nvidia.com](https://build.nvidia.com/models) for developers.

---

**Q: Does it work with Copilot Agent Mode and Tools?**

**A:** Yes. The supported chat models are tool-capable and support autonomous file editing, terminal execution, and MCP tools with automatic JSON repair.

---

**Q: How do I check if NVIDIA NIM is busy or down?**

**A:** While unofficial, try this page: https://nimstats.aathil.com/

## Development

### Prerequisites
- Node.js (>=20) and npm

### Install dependencies
```bash
npm install
```

### Build the extension
```bash
npm run compile   # produces the compiled output in ./out
```

### Run the test suite
```bash
npm test          # runs Jest; all tests should pass
```

### Create a VSIX package (for local installation)
```bash
npm run package:vsix   # compiles then packages the extension
```
The resulting `.vsix` file can be installed via **Extensions → Install from VSIX…** in VS Code.

---

## Support

This extension is maintained on a best-effort basis. Fixes for retired or changed NVIDIA NIM models still land, but replies to issues can take a while. Bug reports with the turn report file attached get priority: run `NVIDIA NIM: Save Last Turn Report` right after the failing turn and drag and drop the saved file into the issue. Reports without it are closed automatically.

If this extension saves you time and makes working with NVIDIA NIM in Copilot Chat smoother, you can support its maintenance on [Ko-fi](https://ko-fi.com/baurzhanbissanov).

---

## License

[MIT](LICENSE)
