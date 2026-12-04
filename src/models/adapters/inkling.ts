import { ReasoningEffortAdapter } from "./base";

/**
 * Thinking Machines Inkling 2 Small. Reasoning arrives in `reasoning_content`
 * and is controlled by top-level `reasoning_effort`. The NVIDIA NIM model card
 * documents `low`, `medium`, `high`, `xhigh`, and `max` (`temperature` 0..2
 * default 1, `top_p` (0, 1] default 1). Hosted probe on 2026-12-04: the endpoint
 * also accepts `none` and `minimal`, but still emits `reasoning_content` for
 * `none` whenever a system prompt or tools are present, so `none` maps to `low`
 * and `modelAlwaysReasons` stays true for summarization and vision budgets.
 * `chat_template_kwargs` thinking switches are ignored.
 */
export class InklingAdapter extends ReasoningEffortAdapter {
  override readonly defaultTopP = 1.0;
  override readonly maxTemperature = 2.0;

  constructor() {
    super(/(^|[\/_-])inkling([\/_-]|$)/i, ["low", "medium", "high", "xhigh", "max"]);
  }
}
