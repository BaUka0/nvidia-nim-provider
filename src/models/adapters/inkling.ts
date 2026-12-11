import { ReasoningEffortAdapter } from "./base";

/**
 * Thinking Machines Inkling 2 Small and Inkling 2 Mini. Reasoning arrives in
 * `reasoning_content` and is controlled by top-level `reasoning_effort`.
 * Exposed modes are `low`, `medium`, `high`, `xhigh`, and `max` (`temperature`
 * 0..2 default 1, `top_p` (0, 1] default 1). Hosted probes (2026-12-04 for
 * Small, 2026-12-11 for Mini): both endpoints also accept `none` and `minimal`,
 * but Small still emits `reasoning_content` for `none` whenever a system prompt
 * or tools are present, and Mini emits `reasoning_content` for `none` even on
 * plain user prompts (while `low`..`max` scale reasoning tokens). Thus `none`
 * maps to `low` and `modelAlwaysReasons` stays true for summarization and
 * vision budgets. `chat_template_kwargs` thinking switches are ignored.
 */
export class InklingAdapter extends ReasoningEffortAdapter {
  override readonly defaultTopP = 1.0;
  override readonly maxTemperature = 2.0;

  constructor() {
    super(/(^|[\/_-])inkling([\/_-]|$)/i, ["low", "medium", "high", "xhigh", "max"]);
  }
}
