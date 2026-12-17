import { ConfigManager } from "../src/shared/config";
import { MODEL_LIST, normalizeNvidiaModels } from "../src/models/catalog";
import {
  getModelAdapter,
  getModelCapabilityContract,
  isReasoningIsolationExpected,
  ModelAdapter,
  ReasoningParameterFormat,
  ReasoningRouting,
  ToolCallProtocol,
  withReasoningOff,
} from "../src/models/adapters";
import { ReasoningStreamRouter } from "../src/messages/reasoning-router";
import { ToolCallStreamAggregator } from "../src/provider/tool-call-aggregator";
import { getIncompleteTextToolCallName, parseTextEmbeddedToolCalls } from "../src/tools/parser";
import { NimChatRequest } from "../src/types";

interface ReasoningModeCase {
  mode: string;
  expectedFields: Record<string, unknown>;
}

interface CapabilityMatrixCase {
  modelId: string;
  reasoningModes: string[];
  reasoningCases: ReasoningModeCase[];
  reasoningParameterFormat: ReasoningParameterFormat;
  toolCallProtocol: ToolCallProtocol;
  reasoningRouting: ReasoningRouting;
  contentOnlyMode: string;
  contentOnlyRouting: "text" | "thinking";
  thinkTag: "think" | "mm:think";
}

const deepSeekReasoningCases: ReasoningModeCase[] = [
  {
    mode: "none",
    expectedFields: { chat_template_kwargs: { thinking: false } },
  },
  {
    mode: "low",
    expectedFields: {
      chat_template_kwargs: { thinking: true, reasoning_effort: "low" },
    },
  },
  {
    mode: "high",
    expectedFields: {
      chat_template_kwargs: { thinking: true, reasoning_effort: "high" },
    },
  },
  {
    mode: "max",
    expectedFields: {
      chat_template_kwargs: { thinking: true, reasoning_effort: "max" },
    },
  },
];

const mistralReasoningCases: ReasoningModeCase[] = [
  { mode: "none", expectedFields: { reasoning_effort: "low" } },
  ...["low", "medium", "high"].map((mode) => ({
    mode,
    expectedFields: { reasoning_effort: mode },
  })),
  { mode: "max", expectedFields: { reasoning_effort: "high" } },
];

const CAPABILITY_MATRIX: CapabilityMatrixCase[] = [
  {
    modelId: "nvidia/nemotron-3-ultra-550b-a55b",
    reasoningModes: ["none", "medium", "high"],
    reasoningCases: [
      { mode: "none", expectedFields: { chat_template_kwargs: { enable_thinking: false } } },
      {
        mode: "medium",
        expectedFields: { chat_template_kwargs: { enable_thinking: true, medium_effort: true } },
      },
      { mode: "high", expectedFields: { chat_template_kwargs: { enable_thinking: true } } },
    ],
    reasoningParameterFormat: "chat_template_kwargs",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    reasoningModes: ["none", "low", "high"],
    reasoningCases: [
      { mode: "none", expectedFields: { chat_template_kwargs: { enable_thinking: false } } },
      {
        mode: "low",
        expectedFields: { chat_template_kwargs: { enable_thinking: true, reasoning_budget: 8192 } },
      },
      { mode: "high", expectedFields: { chat_template_kwargs: { enable_thinking: true } } },
    ],
    reasoningParameterFormat: "chat_template_kwargs",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "nvidia/nemotron-3.5-lightning-30b-a3b",
    reasoningModes: ["none", "medium", "high", "xhigh"],
    reasoningCases: [
      {
        mode: "none",
        expectedFields: {
          chat_template_kwargs: { enable_thinking: false, reasoning_budget: 0 },
        },
      },
      {
        mode: "medium",
        expectedFields: {
          chat_template_kwargs: { enable_thinking: true, reasoning_budget: 16384 },
        },
      },
      {
        mode: "high",
        expectedFields: {
          chat_template_kwargs: { enable_thinking: true, reasoning_budget: 26214 },
        },
      },
      {
        mode: "xhigh",
        expectedFields: {
          chat_template_kwargs: { enable_thinking: true, reasoning_budget: 31130 },
        },
      },
    ],
    reasoningParameterFormat: "chat_template_kwargs",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "minimaxai/minimax-m3.1-flash",
    reasoningModes: ["low", "medium", "high", "xhigh", "max"],
    reasoningCases: [
      { mode: "none", expectedFields: { chat_template_kwargs: { reasoning_effort: "low" } } },
      ...["low", "medium", "high", "xhigh", "max"].map((mode) => ({
        mode,
        expectedFields: { chat_template_kwargs: { reasoning_effort: mode } },
      })),
    ],
    reasoningParameterFormat: "chat_template_kwargs",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "low",
    contentOnlyRouting: "text",
    thinkTag: "mm:think",
  },
  {
    modelId: "moonshotai/kimi-k3.1-pro",
    // "none" turns thinking off on the hosted endpoint; xhigh maps onto max.
    reasoningModes: ["none", "low", "high", "max"],
    reasoningCases: [
      { mode: "none", expectedFields: { reasoning_effort: "none" } },
      { mode: "low", expectedFields: { reasoning_effort: "low" } },
      { mode: "high", expectedFields: { reasoning_effort: "high" } },
      { mode: "max", expectedFields: { reasoning_effort: "max" } },
      { mode: "xhigh", expectedFields: { reasoning_effort: "max" } },
    ],
    reasoningParameterFormat: "reasoning_effort",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "poolside/laguna-xs-2.1",
    reasoningModes: ["none", "on"],
    reasoningCases: [
      { mode: "none", expectedFields: { chat_template_kwargs: { enable_thinking: false } } },
      { mode: "on", expectedFields: { chat_template_kwargs: { enable_thinking: true } } },
      { mode: "high", expectedFields: { chat_template_kwargs: { enable_thinking: true } } },
    ],
    reasoningParameterFormat: "chat_template_kwargs",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "qwen/qwen4-35b-a3b",
    // "none" turns thinking off; medium maps to low and max maps to xhigh.
    reasoningModes: ["none", "low", "high", "xhigh"],
    reasoningCases: [
      { mode: "none", expectedFields: { reasoning_effort: "none" } },
      { mode: "low", expectedFields: { reasoning_effort: "low" } },
      { mode: "medium", expectedFields: { reasoning_effort: "low" } },
      { mode: "high", expectedFields: { reasoning_effort: "high" } },
      { mode: "xhigh", expectedFields: { reasoning_effort: "xhigh" } },
      { mode: "max", expectedFields: { reasoning_effort: "xhigh" } },
    ],
    reasoningParameterFormat: "reasoning_effort",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "z-ai/glm-5.3-flash",
    reasoningModes: ["low", "high", "max"],
    reasoningCases: [
      { mode: "low", expectedFields: { reasoning_effort: "low" } },
      { mode: "high", expectedFields: { reasoning_effort: "high" } },
      { mode: "max", expectedFields: { reasoning_effort: "max" } },
    ],
    reasoningParameterFormat: "reasoning_effort",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "low",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    // Always reasons; every off switch leaks the trace into content.
    modelId: "stepfun-ai/step-5-preview",
    reasoningModes: [],
    reasoningCases: [],
    reasoningParameterFormat: "none",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "direct-content",
    contentOnlyMode: "none",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "thinkingmachines/inkling-2-small",
    reasoningModes: ["low", "medium", "high", "xhigh", "max"],
    reasoningCases: [
      { mode: "none", expectedFields: { reasoning_effort: "low" } },
      ...["low", "medium", "high", "xhigh", "max"].map((mode) => ({
        mode,
        expectedFields: { reasoning_effort: mode },
      })),
    ],
    reasoningParameterFormat: "reasoning_effort",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "low",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
  {
    modelId: "thinkingmachines/inkling-2-mini",
    reasoningModes: ["low", "medium", "high", "xhigh", "max"],
    reasoningCases: [
      { mode: "none", expectedFields: { reasoning_effort: "low" } },
      ...["low", "medium", "high", "xhigh", "max"].map((mode) => ({
        mode,
        expectedFields: { reasoning_effort: mode },
      })),
    ],
    reasoningParameterFormat: "reasoning_effort",
    toolCallProtocol: "native-and-text",
    reasoningRouting: "isolated",
    contentOnlyMode: "low",
    contentOnlyRouting: "text",
    thinkTag: "think",
  },
];

function getReasoningFields(request: NimChatRequest): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if ("reasoning_effort" in request) {
    result.reasoning_effort = request.reasoning_effort;
  }
  if ("chat_template_kwargs" in request) {
    result.chat_template_kwargs = request.chat_template_kwargs;
  }
  if ("enable_thinking" in request) {
    result.enable_thinking = request.enable_thinking;
  }
  return result;
}

function createRouter(
  adapter: ModelAdapter,
  mode: string,
): {
  router: ReasoningStreamRouter;
  thinking: string[];
  text: string[];
} {
  const thinking: string[] = [];
  const text: string[] = [];
  return {
    thinking,
    text,
    router: new ReasoningStreamRouter({
      reasoningIsolationExpected: isReasoningIsolationExpected(adapter, mode),
      onThinking: (value) => thinking.push(value),
      onText: (value) => text.push(value),
    }),
  };
}

describe("curated model capability matrix", () => {
  it("covers every curated whitelist model exactly once", () => {
    expect(CAPABILITY_MATRIX.map(({ modelId }) => modelId).sort()).toEqual(
      Object.keys(MODEL_LIST).sort(),
    );
  });

  it.each(CAPABILITY_MATRIX)("$modelId pins the adapter contract", (entry) => {
    expect(MODEL_LIST[entry.modelId]?.adapter).toEqual(expect.any(String));
    expect(getModelCapabilityContract(entry.modelId)).toEqual({
      reasoningModes: entry.reasoningModes,
      reasoningParameterFormat: entry.reasoningParameterFormat,
      toolCallProtocol: entry.toolCallProtocol,
      reasoningRouting: entry.reasoningRouting,
    });
  });

  it.each(
    CAPABILITY_MATRIX.flatMap((entry) =>
      entry.reasoningCases.map((reasoningCase) => ({ ...entry, reasoningCase })),
    ),
  )(
    "$modelId sends exact reasoning fields for $reasoningCase.mode",
    ({ modelId, reasoningCase }) => {
      const request: NimChatRequest = { model: modelId, messages: [] };
      getModelAdapter(modelId).applyReasoningMode!(request, reasoningCase.mode);
      expect(getReasoningFields(request)).toEqual(reasoningCase.expectedFields);
    },
  );

  // No DeepSeek model is curated right now; the family regex still routes a
  // DeepSeek successor ID to DeepSeekAdapter and its reasoning format.
  it("routes an uncatalogued DeepSeek ID to the DeepSeek adapter contract", () => {
    const modelId = "deepseek-ai/deepseek-v4-flash";
    expect(MODEL_LIST[modelId]).toBeUndefined();
    expect(getModelCapabilityContract(modelId)).toEqual({
      reasoningModes: ["none", "low", "high", "max"],
      reasoningParameterFormat: "chat_template_kwargs",
      toolCallProtocol: "native-and-text",
      reasoningRouting: "isolated",
    });
  });

  it.each(deepSeekReasoningCases)(
    "uncatalogued DeepSeek ID sends exact reasoning fields for $mode",
    ({ mode, expectedFields }) => {
      const request: NimChatRequest = { model: "deepseek-ai/deepseek-v4-flash", messages: [] };
      getModelAdapter(request.model).applyReasoningMode!(request, mode);
      expect(getReasoningFields(request)).toEqual(expectedFields);
    },
  );

  // No Mistral model is curated right now; the family regex still routes a
  // Mistral successor ID to MistralAdapter and its reasoning_effort levels.
  it("routes an uncatalogued Mistral ID to the Mistral adapter contract", () => {
    const modelId = "mistralai/mistral-large-5";
    expect(MODEL_LIST[modelId]).toBeUndefined();
    expect(getModelCapabilityContract(modelId)).toEqual({
      reasoningModes: ["low", "medium", "high"],
      reasoningParameterFormat: "reasoning_effort",
      toolCallProtocol: "native-and-text",
      reasoningRouting: "isolated",
    });
  });

  it.each(mistralReasoningCases)(
    "uncatalogued Mistral ID sends exact reasoning fields for $mode",
    ({ mode, expectedFields }) => {
      const request: NimChatRequest = { model: "mistralai/mistral-large-5", messages: [] };
      getModelAdapter(request.model).applyReasoningMode!(request, mode);
      expect(getReasoningFields(request)).toEqual(expectedFields);
    },
  );

  it("Step 5 Preview sends no reasoning parameter, even for internal reasoning-off calls", () => {
    const request: NimChatRequest = { model: "stepfun-ai/step-5-preview", messages: [] };

    expect(getModelAdapter(request.model).applyReasoningMode).toBeUndefined();
    expect(getReasoningFields(withReasoningOff(request))).toEqual({});
  });

  it.each(CAPABILITY_MATRIX)(
    "$modelId has an explicit content-only routing expectation",
    (entry) => {
      const adapter = getModelAdapter(entry.modelId);
      const { router, thinking, text } = createRouter(adapter, entry.contentOnlyMode);

      router.handleContent("content-only answer");
      router.flush();

      if (entry.contentOnlyRouting === "text") {
        expect(text.join("")).toBe("content-only answer");
        expect(thinking).toEqual([]);
      } else {
        expect(thinking.join("")).toBe("content-only answer");
        expect(text).toEqual([]);
      }
    },
  );

  it.each(
    CAPABILITY_MATRIX.filter((entry) => entry.reasoningModes.some((mode) => mode !== "none")),
  )(
    "$modelId keeps a content-only reply visible when reasoning is enabled but never arrives",
    (entry) => {
      const adapter = getModelAdapter(entry.modelId);
      const activeMode = entry.reasoningModes.find((mode) => mode !== "none") ?? "none";
      const { router, thinking, text } = createRouter(adapter, activeMode);

      router.handleContent("plain answer without reasoning");
      router.flush();

      expect(text.join("")).toBe("plain answer without reasoning");
      expect(thinking).toEqual([]);
    },
  );

  it.each(CAPABILITY_MATRIX)(
    "$modelId routes separate reasoning_content before the answer",
    (entry) => {
      const adapter = getModelAdapter(entry.modelId);
      const activeMode = entry.reasoningModes.find((mode) => mode !== "none") ?? "none";
      const { router, thinking, text } = createRouter(adapter, activeMode);

      router.handleReasoningContent("reasoning");
      router.handleContent("ans");
      router.handleContent("wer");
      router.flush();

      expect(thinking.join("")).toBe("reasoning");
      expect(text.join("")).toBe("answer");
    },
  );

  it.each(CAPABILITY_MATRIX)("$modelId handles split open and close think tags", (entry) => {
    const adapter = getModelAdapter(entry.modelId);
    const activeMode = entry.reasoningModes.find((mode) => mode !== "none") ?? "none";
    const { router, thinking, text } = createRouter(adapter, activeMode);
    const openPrefix = entry.thinkTag === "mm:think" ? "<mm:th" : "<th";
    const openSuffix = "ink>reasoning";
    const closePrefix = entry.thinkTag === "mm:think" ? "</mm:th" : "</th";

    router.handleContent(openPrefix);
    router.handleContent(openSuffix);
    router.handleContent(closePrefix);
    router.handleContent("ink>answer");
    router.flush();

    expect(thinking.join("")).toBe("reasoning");
    expect(text.join("")).toBe("answer");
  });

  it.each(CAPABILITY_MATRIX)("$modelId accepts split native tool-call arguments", (entry) => {
    const emitted: Array<{ id: string; name: string; args: Record<string, unknown> }> = [];
    const skipped: string[] = [];
    const aggregator = new ToolCallStreamAggregator({
      options: {
        modelOptions: {},
        tools: [
          {
            name: "lookup_city",
            description: "Look up a city",
            inputSchema: {
              type: "object",
              properties: { city: { type: "string" } },
              required: ["city"],
            },
          },
        ],
      } as never,
      messages: [],
      toolsConfig: ConfigManager.getToolsConfig(),
      onEmitToolCall: (id, name, args) => emitted.push({ id, name, args }),
      onSkipToolCall: (name) => skipped.push(name),
    });

    aggregator.handleToolCalls([
      {
        index: 0,
        id: `${entry.modelId}:call-1`,
        type: "function",
        function: { name: "lookup_city", arguments: '{"city":' },
      } as never,
    ]);
    aggregator.handleToolCalls([
      {
        index: 0,
        function: { arguments: '"Tokyo"}' },
      } as never,
    ]);
    aggregator.flushRemaining();

    expect(entry.toolCallProtocol).toBe("native-and-text");
    expect(emitted).toEqual([
      {
        id: `${entry.modelId}:call-1`,
        name: "lookup_city",
        args: { city: "Tokyo" },
      },
    ]);
    expect(skipped).toEqual([]);
  });

  it.each(CAPABILITY_MATRIX)("$modelId accepts the text tool-call fallback", (entry) => {
    const parser = parseTextEmbeddedToolCalls;
    const parsed = parser(
      '<|tool_call_begin|>lookup_city<|tool_call_argument_begin|>{"city":"Tokyo"}<|tool_call_end|>',
    );

    expect(entry.toolCallProtocol).toBe("native-and-text");
    expect(parsed.incompleteText).toBe("");
    expect(parsed.segments).toEqual([
      {
        type: "toolCall",
        toolCall: { name: "lookup_city", args: { city: "Tokyo" } },
      },
    ]);
  });

  it("classifies malformed and truncated text tool calls", () => {
    const malformed = parseTextEmbeddedToolCalls(
      '<|tool_call_begin|>lookup_city<|tool_call_argument_begin|>{"city":"Tokyo"<|tool_call_end|>',
    );
    const truncated = parseTextEmbeddedToolCalls(
      '<|tool_call_begin|>lookup_city<|tool_call_argument_begin|>{"city":"Tok',
    );

    expect(malformed.segments).toEqual([{ type: "invalidToolCall", name: "lookup_city" }]);
    expect(malformed.incompleteText).toBe("");
    expect(truncated.segments).toEqual([]);
    expect(getIncompleteTextToolCallName(truncated.incompleteText)).toBe("lookup_city");
  });

  it.each(CAPABILITY_MATRIX.filter((entry) => MODEL_LIST[entry.modelId].supportsVision))(
    "$modelId explicitly supports vision input",
    (entry) => {
      expect(MODEL_LIST[entry.modelId].supportsVision).toBe(true);
    },
  );

  it.each(CAPABILITY_MATRIX.filter((entry) => !MODEL_LIST[entry.modelId].supportsVision))(
    "$modelId explicitly rejects vision input",
    (entry) => {
      expect(MODEL_LIST[entry.modelId].supportsVision).toBe(false);
    },
  );

  it("uses curated capabilities instead of trusting an API capability default", () => {
    const normalized = normalizeNvidiaModels([
      {
        id: "nvidia/nemotron-3-ultra-550b-a55b",
        capabilities: { tool_calling: false, vision: true },
      },
    ]);

    expect(normalized).toEqual([
      expect.objectContaining({
        supportsTools: true,
        supportsVision: false,
      }),
    ]);
  });

  it("fails closed for models outside the curated whitelist", () => {
    expect(
      normalizeNvidiaModels([
        {
          id: "new-provider/model-with-every-capability",
          capabilities: { tool_calling: true, vision: true },
          metadata: { context_window: 1000000, max_output_tokens: 100000 },
        },
      ]),
    ).toEqual([]);
  });
});

describe("Nemotron 3.5 Super VL reasoning budget", () => {
  const adapter = getModelAdapter("nvidia/nemotron-3.5-super-vl-120b-a12b");
  const request = (maxTokens?: number): NimChatRequest => ({
    model: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    messages: [],
    ...(maxTokens !== undefined ? { max_tokens: maxTokens } : {}),
  });

  it("keeps half of a small max_tokens for the answer in Low", () => {
    const body = request(6000);
    adapter.applyReasoningMode?.(body, "low");
    expect(body.chat_template_kwargs).toEqual({ enable_thinking: true, reasoning_budget: 3000 });
  });

  it("drops a leftover budget when switching back to High", () => {
    const body = request(65536);
    adapter.applyReasoningMode?.(body, "low");
    adapter.applyReasoningMode?.(body, "high");
    expect(body.chat_template_kwargs).toEqual({ enable_thinking: true });
  });

  it("does not send low_effort, which hosted NIM ignores for this model", () => {
    const body = request(65536);
    adapter.applyReasoningMode?.(body, "low");
    expect(body.chat_template_kwargs).not.toHaveProperty("low_effort");
  });
});
