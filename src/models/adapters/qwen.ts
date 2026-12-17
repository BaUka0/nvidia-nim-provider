import { ReasoningEffortAdapter } from "./base";

/**
 * Alibaba Qwen 4 35B A3B. Reasoning arrives in `reasoning_content` and is
 * controlled by top-level `reasoning_effort` (`none`, `low`, `high`, `xhigh`).
 * Hosted probe on 2026-12-17: `none` (and `off`, matching
 * `chat_template_kwargs.enable_thinking: false`) produces 0 reasoning tokens
 * with no `<think>` tag leaks on plain, system+tool, and vision turns, so
 * `withReasoningOff` disables thinking cleanly (`modelAlwaysReasons` is false).
 * `minimal`, `medium`, and `max` return SSE HTTP 400 ("Invalid request"), so
 * `medium` maps to `low` and `max` maps to `xhigh`.
 */
export class QwenAdapter extends ReasoningEffortAdapter {
  constructor() {
    super(/(^|[\/_-])qwen\d*([\/_-]|$)/i, ["none", "low", "high", "xhigh"]);
  }
}
