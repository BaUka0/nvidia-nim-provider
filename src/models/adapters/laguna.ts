import { NimChatRequest } from "../../types";
import { BaseModelAdapter, ensureChatTemplateKwargs, resolveReasoningMode } from "./base";

/**
 * Poolside Laguna XS 2.1. Reasoning is a binary switch via
 * `chat_template_kwargs.enable_thinking` (`true` / `false`), documented on
 * build.nvidia.com. Hosted probe on 2026-12-04: `enable_thinking: false`
 * produces 0 reasoning tokens with no tag leaks, and `enable_thinking: true`
 * isolates reasoning into `reasoning_content`. Top-level `reasoning_effort`
 * is not used: `reasoning_effort: "none"` leaks `</think>` into `content`,
 * higher levels are unscaled, and `reasoning_budget` returns HTTP 400.
 */
export class LagunaAdapter extends BaseModelAdapter {
  readonly idPattern = /(^|[\/_-])laguna([\/_-]|$)/i;

  readonly supportedReasoningModes = ["none", "on"];
  readonly reasoningParameterFormat = "chat_template_kwargs" as const;

  applyReasoningMode(request: NimChatRequest, mode: string): void {
    const resolved = resolveReasoningMode(mode, this.supportedReasoningModes);
    const kwargs = ensureChatTemplateKwargs(request);
    kwargs.enable_thinking = resolved !== "none";
  }
}
