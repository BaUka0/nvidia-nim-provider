import * as vscode from "vscode";
import { MODEL_LIST } from "../src/models/catalog";
import { getModelAdapter } from "../src/models/adapters";
import { NvidiaModelDiscoveryService } from "../src/models/discovery";
import { getThinkingPartValue } from "../src/messages/parts";
import { NimRequestBuilder } from "../src/provider/request-builder";
import { ConfigManager } from "../src/shared/config";
import { makeChatMessages, makeChatOptions, makeModel, makeSecrets } from "./helpers/fakes";

const lookupTool = {
  name: "lookup_city",
  description: "Look up a city",
  inputSchema: {
    type: "object",
    properties: { city: { type: "string" } },
    required: ["city"],
  },
};

async function prepare(
  modelId: string,
  options: { tools?: boolean; temperature?: number; topP?: number } = {},
) {
  return NimRequestBuilder.prepareRequest({
    model: makeModel({
      id: modelId,
      name: modelId,
      maxInputTokens: 100_000,
      maxOutputTokens: MODEL_LIST[modelId]?.maxOutputTokens ?? 4096,
    }),
    messages: makeChatMessages({
      role: 1,
      content: [new vscode.LanguageModelTextPart("hello")],
    }),
    options: makeChatOptions({
      ...(options.tools ? { tools: [lookupTool] } : {}),
      modelOptions: {
        ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
        ...(options.topP !== undefined ? { top_p: options.topP } : {}),
      },
    }),
    contextWindow: 200_000,
    supportsTools: true,
    supportsVision: false,
    apiKey: "test-key",
    userAgent: "test-agent",
    config: ConfigManager.getNimConfig(),
  });
}

describe("NVIDIA model card compliance", () => {
  it("caps Nemotron 3 Ultra and 3.5 Lightning output at the documented 32768 max_tokens", () => {
    expect(MODEL_LIST["nvidia/nemotron-3-ultra-550b-a55b"].maxOutputTokens).toBe(32768);
    expect(MODEL_LIST["nvidia/nemotron-3.5-lightning-30b-a3b"].maxOutputTokens).toBe(32768);
  });

  it("sends the full 262144 max_tokens for Step 5 Preview", async () => {
    const id = "stepfun-ai/step-5-preview";
    expect(MODEL_LIST[id].maxOutputTokens).toBe(262144);

    const discovery = new NvidiaModelDiscoveryService(makeSecrets(), "test-ua");
    const [info] = discovery.mapToChatInformation([{ id, ...MODEL_LIST[id] }]);
    // Input budget = window - output reservation - safety margin (1%).
    expect(info.maxInputTokens).toBe(1_048_576 - 262_144 - 10_486);
    expect(info.maxContextWindowTokens).toBe(1_048_576);

    const prepared = await NimRequestBuilder.prepareRequest({
      model: makeModel({
        id,
        name: "Step 5 Preview",
        maxInputTokens: info.maxInputTokens,
        maxOutputTokens: info.maxOutputTokens,
      }),
      messages: makeChatMessages({ role: 1, content: [new vscode.LanguageModelTextPart("hi")] }),
      options: makeChatOptions(),
      contextWindow: 1_048_576,
      supportsTools: false,
      supportsVision: false,
      apiKey: "test-key",
      userAgent: "test-agent",
      config: ConfigManager.getNimConfig(),
    });
    expect(prepared.requestBody.max_tokens).toBe(262144);
  });

  // Hosted NIM fixes top_p at 0.95 for Kimi K3.1 Pro and answers any other
  // value with HTTP 400.
  it("never sends top_p to Kimi K3.1 Pro, even when a caller sets it", async () => {
    const prepared = await prepare("moonshotai/kimi-k3.1-pro", { topP: 0.5 });

    expect(prepared.requestBody).not.toHaveProperty("top_p");
    expect(prepared.requestBody.reasoning_effort).toBe("high");
  });

  it("still sends top_p to models that accept it", async () => {
    const prepared = await prepare("z-ai/glm-5.3-flash");

    expect(prepared.requestBody.top_p).toBe(0.95);
  });

  it("clamps top_p above zero so NIM exclusiveMinimum validation never fails", async () => {
    const prepared = await prepare("thinkingmachines/inkling-2-small", { topP: 0 });

    expect(prepared.requestBody.top_p).toBe(0.01);
  });

  // Mistral's chat template answers a trailing assistant message with a bare
  // HTTP 400 unless the request asks vLLM to continue it.
  it("marks a host assistant prefill for continuation on Mistral Large 4", async () => {
    const id = "mistralai/mistral-large-4-1t-a52b";
    const prepared = await NimRequestBuilder.prepareRequest({
      model: makeModel({ id, name: id, maxInputTokens: 100_000, maxOutputTokens: 4096 }),
      messages: makeChatMessages(
        { role: 1, content: [new vscode.LanguageModelTextPart("hi")] },
        { role: 2, content: [new vscode.LanguageModelTextPart("hello")] },
      ),
      options: makeChatOptions(),
      contextWindow: 200_000,
      supportsTools: false,
      supportsVision: false,
      apiKey: "test-key",
      userAgent: "test-agent",
      config: ConfigManager.getNimConfig(),
    });

    expect(prepared.requestBody.messages.at(-1)?.role).toBe("assistant");
    expect(prepared.requestBody.continue_final_message).toBe(true);
    expect(prepared.requestBody.add_generation_prompt).toBe(false);
    expect((await prepare(id)).requestBody).not.toHaveProperty("continue_final_message");
  });

  it("clamps temperature to the documented maximum of 1", async () => {
    const prepared = await prepare("z-ai/glm-5.3-flash", { temperature: 1.7 });

    expect(prepared.requestBody.temperature).toBe(1);
  });

  // Inkling 2 models document temperature 0..2 (default 1) and top_p (0, 1] (default 1).
  it.each(["thinkingmachines/inkling-2-small", "thinkingmachines/inkling-2-mini"])(
    "keeps %s sampling within its documented ranges",
    async (modelId) => {
      const prepared = await prepare(modelId, { temperature: 1.7 });

      expect(prepared.requestBody.temperature).toBe(1.7);
      expect(prepared.requestBody.top_p).toBe(1);
      expect(prepared.requestBody.reasoning_effort).toBe("high");
    },
  );

  it.each([
    "thinkingmachines/inkling-2-small",
    "thinkingmachines/inkling-2-mini",
    "qwen/qwen4-35b-a3b",
  ])("caps %s images at 4 per request", (modelId) => {
    const image = (byte: number) => ({
      mimeType: "image/png",
      data: new Uint8Array([137, 80, 78, 71, byte]),
    });
    const inputMessages = makeChatMessages(
      ...Array.from({ length: 6 }, (_, i) => ({
        role: 1,
        content: [new vscode.LanguageModelTextPart(`img ${i}`), image(i)],
      })),
    );

    const result = NimRequestBuilder.convertMessagesWithProfile({
      messages: inputMessages,
      modelId,
      contextWindow: 1_048_576,
      adapter: getModelAdapter(modelId),
      supportsVision: true,
      toolsEnabled: false,
    });

    const imagesPerMessage = result.map((m) =>
      Array.isArray(m.content) ? m.content.filter((p) => p.type === "image_url").length : 0,
    );
    expect(imagesPerMessage).toEqual([0, 0, 1, 1, 1, 1]);
  });

  // Laguna XS 2.1 uses chat_template_kwargs.enable_thinking (top-level
  // reasoning_effort: "none" leaks </think> into content) and caps temperature at 1.
  it("toggles Laguna XS 2.1 via enable_thinking and clamps temperature to 1", async () => {
    const prepared = await prepare("poolside/laguna-xs-2.1", { temperature: 1.7 });

    expect(prepared.requestBody.temperature).toBe(1);
    expect(prepared.requestBody.top_p).toBe(0.95);
    expect(prepared.requestBody.chat_template_kwargs).toEqual({ enable_thinking: true });
    expect(prepared.requestBody).not.toHaveProperty("reasoning_effort");
  });

  // Qwen 4 35B A3B documents temperature 0..1 on build.nvidia.com, uses top-level
  // reasoning_effort (`none`, `low`, `high`, `xhigh`), and defaults to temperature 1 / top_p 0.95.
  it("sends top-level reasoning_effort for Qwen 4 35B A3B and clamps temperature to 1", async () => {
    const prepared = await prepare("qwen/qwen4-35b-a3b", { temperature: 1.7 });

    expect(prepared.requestBody.temperature).toBe(1);
    expect(prepared.requestBody.top_p).toBe(0.95);
    expect(prepared.requestBody.reasoning_effort).toBe("high");
    expect(prepared.requestBody).not.toHaveProperty("chat_template_kwargs");
  });

  // On hosted NIM streaming, force_nonempty_content stops the endpoint from
  // splitting reasoning out: the trace and a literal </think> land in content
  // and show up in the chat. Never send it, with or without tools.
  it.each(["nvidia/nemotron-3-ultra-550b-a55b", "nvidia/nemotron-3.5-lightning-30b-a3b"])(
    "%s never sends force_nonempty_content",
    async (modelId) => {
      const withTools = await prepare(modelId, { tools: true });
      const withoutTools = await prepare(modelId);

      expect(withTools.requestBody.chat_template_kwargs).not.toHaveProperty(
        "force_nonempty_content",
      );
      expect(withoutTools.requestBody.chat_template_kwargs).not.toHaveProperty(
        "force_nonempty_content",
      );
    },
  );

  it("keeps the calibrated 0.6 tool temperature on Nemotron", async () => {
    const prepared = await prepare("nvidia/nemotron-3-ultra-550b-a55b", { tools: true });

    expect(prepared.requestBody.temperature).toBe(0.6);
    expect(prepared.requestBody).not.toHaveProperty("reasoning_effort");
  });

  it("reads thinking parts whose value is an array of strings", () => {
    expect(getThinkingPartValue({ type: "thinking", value: ["first ", "second"] })).toBe(
      "first second",
    );
    expect(getThinkingPartValue({ type: "thinking", value: ["ok", 1] })).toBeUndefined();
  });
});
