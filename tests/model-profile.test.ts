import { getModelAdapter } from "../src/models/adapters";
import { NimChatMessage, NimChatRequest } from "../src/types";

describe("getModelAdapter", () => {
  it.each([
    // Kimi K3 fixes top_p server-side, so the profile never sends one.
    ["kimi-k3", 1, 1, undefined, undefined],
    ["nemotron-70b", 1, 0.6, undefined, 0.95],
  ])(
    "returns a specialized tool-enabled profile for %s",
    (
      modelId: string,
      expectedDefaultTemperature: number,
      expectedToolTemperature: number,
      expectedParallelToolCalls: boolean | undefined,
      expectedTopP: number | undefined,
    ) => {
      const adapter = getModelAdapter(modelId);
      const profile = adapter.getProfile({ toolsEnabled: true });

      expect(profile.defaultTemperature).toBe(expectedDefaultTemperature);
      expect(profile.toolTemperature).toBe(expectedToolTemperature);
      expect(profile.defaultTopP).toBe(expectedTopP);
      expect(profile.topPSupported).toBe(expectedTopP !== undefined);
      expect(profile.maxTemperature).toBe(1);
      expect(profile.parallelToolCalls).toBe(expectedParallelToolCalls);
      expect(profile.extraSystemMessages).toEqual([]);
    },
  );

  it("does not add extra system guidance when tools are disabled", () => {
    const adapter = getModelAdapter("kimi-k2.6");
    const profile = adapter.getProfile({ toolsEnabled: false });

    expect(profile.defaultTemperature).toBe(1);
    expect(profile.extraSystemMessages).toEqual([]);
  });

  it("falls back to the default profile for unknown models", () => {
    const adapter = getModelAdapter("unknown-model");
    const profile = adapter.getProfile({ toolsEnabled: true });

    expect(profile.defaultTemperature).toBe(1);
    expect(profile.extraSystemMessages).toEqual([]);
  });

  it("does not add extra system guidance when tools are disabled for unknown models", () => {
    const adapter = getModelAdapter("unknown-model");
    const profile = adapter.getProfile({ toolsEnabled: false });

    expect(profile.defaultTemperature).toBe(1);
    expect(profile.extraSystemMessages).toEqual([]);
  });
});

describe("applyReasoningMode", () => {
  it("dispatches Lightning from the catalog adapter id, not the generic nemotron regex", () => {
    expect(getModelAdapter("nvidia/nemotron-3.5-lightning-30b-a3b").reasoningParameterFormat).toBe(
      "chat_template_kwargs",
    );
    expect(getModelAdapter("nvidia/nemotron-3-ultra-550b-a55b").reasoningParameterFormat).toBe(
      "chat_template_kwargs",
    );
    expect(getModelAdapter("nvidia/nemotron-3.5-lightning-30b-a3b")).not.toBe(
      getModelAdapter("nvidia/nemotron-3-ultra-550b-a55b"),
    );
  });

  it("exposes Kimi reasoning effort modes and sends the selected mode", () => {
    const adapter = getModelAdapter("moonshotai/kimi-k3.1-pro");
    const request: NimChatRequest = {
      model: "moonshotai/kimi-k3.1-pro",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["none", "low", "high", "max"]);

    adapter.applyReasoningMode!(request, "high");
    expect(request.reasoning_effort).toBe("high");

    // The hosted endpoint turns thinking off for "none".
    adapter.applyReasoningMode!(request, "none");
    expect(request.reasoning_effort).toBe("none");
  });

  it("exposes Inkling 2 reasoning effort modes and documented sampling limits", () => {
    const adapter = getModelAdapter("thinkingmachines/inkling-2-small");
    const request: NimChatRequest = {
      model: "thinkingmachines/inkling-2-small",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["low", "medium", "high", "xhigh", "max"]);
    expect(adapter.getProfile({ toolsEnabled: true })).toMatchObject({
      defaultTemperature: 1,
      defaultTopP: 1,
      topPSupported: true,
      maxTemperature: 2,
    });

    adapter.applyReasoningMode!(request, "medium");
    expect(request.reasoning_effort).toBe("medium");
    expect(request.chat_template_kwargs).toBeUndefined();

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.reasoning_effort).toBe("xhigh");

    adapter.applyReasoningMode!(request, "max");
    expect(request.reasoning_effort).toBe("max");

    adapter.applyReasoningMode!(request, "none");
    expect(request.reasoning_effort).toBe("low");

    expect(getModelAdapter("thinkingmachines/inkling-2-mini")).toBe(adapter);
    expect(getModelAdapter("thinkingmachines/inkling-3-mini")).toBe(adapter);
  });

  it("toggles Laguna XS 2.1 reasoning through chat_template_kwargs.enable_thinking", () => {
    const adapter = getModelAdapter("poolside/laguna-xs-2.1");
    const request: NimChatRequest = {
      model: "poolside/laguna-xs-2.1",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["none", "on"]);
    expect(adapter.getProfile({ toolsEnabled: true })).toMatchObject({
      defaultTemperature: 1,
      defaultTopP: 0.95,
      topPSupported: true,
      maxTemperature: 1,
    });

    adapter.applyReasoningMode!(request, "on");
    expect(request.chat_template_kwargs).toEqual({ enable_thinking: true });
    expect(request.reasoning_effort).toBeUndefined();

    adapter.applyReasoningMode!(request, "high");
    expect(request.chat_template_kwargs).toEqual({ enable_thinking: true });

    adapter.applyReasoningMode!(request, "none");
    expect(request.chat_template_kwargs).toEqual({ enable_thinking: false });

    expect(getModelAdapter("poolside/laguna-s-2.1")).toBe(adapter);
  });

  it("exposes Qwen 4 reasoning effort modes and maps unsupported levels safely", () => {
    const adapter = getModelAdapter("qwen/qwen4-35b-a3b");
    const request: NimChatRequest = {
      model: "qwen/qwen4-35b-a3b",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["none", "low", "high", "xhigh"]);
    expect(adapter.getProfile({ toolsEnabled: true })).toMatchObject({
      defaultTemperature: 1,
      defaultTopP: 0.95,
      topPSupported: true,
      maxTemperature: 1,
    });

    adapter.applyReasoningMode!(request, "none");
    expect(request.reasoning_effort).toBe("none");
    expect(request.chat_template_kwargs).toBeUndefined();

    adapter.applyReasoningMode!(request, "medium");
    expect(request.reasoning_effort).toBe("low");

    adapter.applyReasoningMode!(request, "high");
    expect(request.reasoning_effort).toBe("high");

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.reasoning_effort).toBe("xhigh");

    adapter.applyReasoningMode!(request, "max");
    expect(request.reasoning_effort).toBe("xhigh");

    expect(getModelAdapter("qwen/qwen4-235b-a22b")).toBe(adapter);
    expect(getModelAdapter("qwen4-35b-a3b")).toBe(adapter);
  });

  it("exposes MiniMax M3.1 Flash reasoning effort modes in chat_template_kwargs", () => {
    const adapter = getModelAdapter("minimaxai/minimax-m3.1-flash");
    const request: NimChatRequest = {
      model: "minimaxai/minimax-m3.1-flash",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["low", "medium", "high", "xhigh", "max"]);
    expect(adapter.getProfile({ toolsEnabled: true }).defaultTemperature).toBe(1);

    adapter.applyReasoningMode!(request, "high");
    expect(request.chat_template_kwargs).toEqual({ reasoning_effort: "high" });
    expect(request.reasoning_effort).toBeUndefined();

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.chat_template_kwargs).toEqual({ reasoning_effort: "xhigh" });

    adapter.applyReasoningMode!(request, "max");
    expect(request.chat_template_kwargs).toEqual({ reasoning_effort: "max" });

    adapter.applyReasoningMode!(request, "none");
    expect(request.chat_template_kwargs).toEqual({ reasoning_effort: "low" });
  });

  it("exposes Mistral Large 4 reasoning effort modes and never sends unsupported levels", () => {
    const adapter = getModelAdapter("mistralai/mistral-large-4-1t-a52b");
    const request: NimChatRequest = {
      model: "mistralai/mistral-large-4-1t-a52b",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["low", "medium", "high"]);
    expect(adapter.getProfile({ toolsEnabled: true })).toMatchObject({
      defaultTemperature: 1,
      defaultTopP: 0.95,
    });

    adapter.applyReasoningMode!(request, "medium");
    expect(request.reasoning_effort).toBe("medium");
    expect(request.chat_template_kwargs).toBeUndefined();

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.reasoning_effort).toBe("high");

    adapter.applyReasoningMode!(request, "none");
    expect(request.reasoning_effort).toBe("low");
  });

  it("continues a trailing assistant prefill on Mistral Large 4 instead of sending it as-is", () => {
    const adapter = getModelAdapter("mistralai/mistral-large-4-1t-a52b");
    const prefill: NimChatRequest = {
      model: "mistralai/mistral-large-4-1t-a52b",
      messages: [
        { role: "user", content: "hi" },
        { role: "assistant", content: "hello" },
      ],
    };
    const userTail: NimChatRequest = {
      model: "mistralai/mistral-large-4-1t-a52b",
      messages: [{ role: "user", content: "hi" }],
    };
    const toolCallTail: NimChatRequest = {
      model: "mistralai/mistral-large-4-1t-a52b",
      messages: [
        { role: "user", content: "hi" },
        {
          role: "assistant",
          content: "",
          tool_calls: [
            { id: "call_1", type: "function", function: { name: "x", arguments: "{}" } },
          ],
        },
      ],
    };

    adapter.applyRequestWorkaround!(prefill);
    adapter.applyRequestWorkaround!(userTail);
    adapter.applyRequestWorkaround!(toolCallTail);

    expect(prefill).toMatchObject({ continue_final_message: true, add_generation_prompt: false });
    expect(userTail).not.toHaveProperty("continue_final_message");
    expect(toolCallTail).not.toHaveProperty("continue_final_message");
  });

  it("exposes GLM reasoning effort modes and maps selected modes", () => {
    const adapter = getModelAdapter("z-ai/glm-5.3-flash");
    const request: NimChatRequest = {
      model: "z-ai/glm-5.3-flash",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["low", "high", "max"]);
    expect(adapter.getProfile({ toolsEnabled: true }).defaultTemperature).toBe(1);

    adapter.applyReasoningMode!(request, "high");
    expect(request.reasoning_effort).toBe("high");

    adapter.applyReasoningMode!(request, "max");
    expect(request.reasoning_effort).toBe("max");

    adapter.applyReasoningMode!(request, "low");
    expect(request.reasoning_effort).toBe("low");

    adapter.applyReasoningMode!(request, "none");
    expect(request.reasoning_effort).toBe("low");

    expect(getModelAdapter("z-ai/glm-5.3")).toBe(adapter);
  });

  it("maps Lightning reasoning modes to OpenRouter-style reasoning_budget percentages", () => {
    const adapter = getModelAdapter("nvidia/nemotron-3.5-lightning-30b-a3b");
    const request: NimChatRequest = {
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
      messages: [],
    };

    expect(adapter.supportedReasoningModes).toEqual(["none", "medium", "high", "xhigh"]);
    expect(adapter.getProfile({ toolsEnabled: true }).defaultTemperature).toBe(1);
    expect(adapter.getProfile({ toolsEnabled: true }).toolTemperature).toBe(0.6);
    expect(adapter.getProfile({ toolsEnabled: true }).parallelToolCalls).toBeUndefined();

    adapter.applyReasoningMode!(request, "medium");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 16384,
    });
    expect(request.reasoning_effort).toBeUndefined();

    adapter.applyReasoningMode!(request, "high");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 26214,
    });

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 31130,
    });

    adapter.applyReasoningMode!(request, "none");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: false,
      reasoning_budget: 0,
    });
  });

  it("scales Lightning reasoning_budget from the request max_tokens cap", () => {
    const adapter = getModelAdapter("nvidia/nemotron-3.5-lightning-30b-a3b");
    const request: NimChatRequest = {
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
      messages: [],
      max_tokens: 8000,
    };

    adapter.applyReasoningMode!(request, "medium");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 4000,
    });

    adapter.applyReasoningMode!(request, "high");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 6400,
    });

    adapter.applyReasoningMode!(request, "xhigh");
    expect(request.chat_template_kwargs).toEqual({
      enable_thinking: true,
      reasoning_budget: 7600,
    });
  });

  describe("KimiAdapter applyMessagesWorkaround", () => {
    const adapter = getModelAdapter("moonshotai/kimi-k3");

    it("does not mutate plain assistant text messages", () => {
      const messages: NimChatMessage[] = [
        { role: "user", content: "Hello" },
        { role: "assistant", content: "Hi there!" },
      ];
      const result = adapter.applyMessagesWorkaround!(messages);
      expect(result).toBe(messages);
      expect(result[1].reasoning_content).toBeUndefined();
    });

    it("preserves assistant messages that already have reasoning_content", () => {
      const messages: NimChatMessage[] = [
        { role: "user", content: "Run tool" },
        {
          role: "assistant",
          content: "Calling tool",
          reasoning_content: "Thinking about args...",
          tool_calls: [
            { id: "call_1", type: "function", function: { name: "test", arguments: "{}" } },
          ],
        },
      ];
      const result = adapter.applyMessagesWorkaround!(messages);
      expect(result[1].reasoning_content).toBe("Thinking about args...");
    });

    it("injects fallback reasoning_content only for assistant messages with tool_calls", () => {
      const messages: NimChatMessage[] = [
        { role: "user", content: "Run tool" },
        {
          role: "assistant",
          content: "",
          tool_calls: [
            { id: "call_1", type: "function", function: { name: "test", arguments: "{}" } },
          ],
        },
      ];
      const result = adapter.applyMessagesWorkaround!(messages);
      expect(result[1].reasoning_content).toBe(" ");
    });
  });
});
