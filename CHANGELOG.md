# Change Log

What changed for Copilot Chat users. Contributor notes live in `CHANGELOG.dev.md`.

## [1.16.0] - 2026-12-17

### Added

- Qwen 4 35B A3B is in the model picker: compact 35B/3B-active multimodal model with 1M context, up to 131,072 output tokens, tool calling, and image input. Reasoning can be `None` (off), `Low`, `High`, or `XHigh`. NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be picked as a backup, vision backup, or summarization model.

### Removed

- Mistral Large 4 is removed from the model list. NVIDIA retired it on December 15, 2026, and it is no longer available. If it was set as your backup, vision backup, or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer.

## [1.15.0] - 2026-12-11

### Added

- Inkling 2 Mini from Thinking Machines Lab is in the model picker: compact 26.4B model with 1M context, up to 131,072 output tokens, tool calling, and image input. Reasoning effort can be `Low`, `Medium`, `High`, `XHigh`, or `Max` (`None` maps to `Low`). NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be picked as a backup, vision backup, or summarization model.

### Deprecated

- Mistral Large 4 now shows a retirement countdown in the model picker. NVIDIA retires it on December 14, 2026 (with shutdown on December 15, 2026). Pick another model before then. If it is set as your backup, vision backup, or summarization model, change it in the Settings UI or `settings.json`.

## [1.14.0] - 2026-12-04

### Added

- Inkling 2 Small from Thinking Machines Lab is in the model picker: 1M context, up to 131,072 output tokens, tool calling, and image input. Reasoning effort can be `Low`, `Medium`, `High`, `XHigh`, or `Max` (`None` maps to `Low`). NVIDIA accepts up to 4 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be picked as a backup, vision backup, or summarization model.
- Laguna XS 2.1 from Poolside is in the model picker: 262K context, up to 65,536 output tokens, and tool calling (text-only; image prompts fail over to your vision backup model). Reasoning can be switched between `None` (off) and `On`. It can also be picked as a backup or summarization model.

### Fixed

- The `XHigh` reasoning mode now displays as `XHigh` in the model picker instead of `Xhigh`.
- Setting `nvidia-nim.generation.topP` to `0` in the Settings UI or `settings.json` is now clamped to `0.01` instead of being rejected by NVIDIA NIM.

## [1.13.1] - 2026-11-25

### Removed

- Muse Glimmer is removed from the model list. NVIDIA retired it on November 23, 2026, and it is no longer available. Nemotron 3.5 Super VL is now the default vision backup model. If Muse Glimmer was set as your backup or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer.

## [1.13.0] - 2026-11-18

### Added

- Kimi K3.1 Pro from Moonshot AI is in the model picker: 1M context, up to 65,536 output tokens, tool calling, and image input. Reasoning can be `None` (off), `Low`, `High`, or `Max`. NVIDIA accepts up to 10 images per conversation for it, so older images past that are replaced with a short note instead of failing the request. It can also be picked as a backup, vision backup, or summarization model.

### Removed

- DeepSeek V4.1 Flash is removed from the model list. NVIDIA retired it on November 16, 2026, and it is no longer available. No DeepSeek model is in the list right now. If it was set as your backup or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer.

### Fixed

- When a model that reads images fails during a chat where a tool returned an image (for example a screenshot), the backup is now a model that can read images too. Before, a text-only backup could be picked and the image was silently dropped.
- Token counts in the status bar drop a trailing `.0`: `128k` and `1M` instead of `128.0k` and `1.0M`.
- The status bar now shows how much of the context size picked in the model picker a chat uses. With 128K picked on a 1M model it read `18.3k/1.0M` instead of `18.3k/128K`.
- Long conversations no longer slow down on every turn once the history gets large. The extension used to summarize the older turns again before each request when the conversation passed 85% of the context size, which added several seconds to every turn and made responses slower because the model could not reuse the start of the previous request. It now leaves this to Copilot Chat, which compacts the conversation once and keeps the summary, and only compacts by itself when a request would not fit at all.
- A summarization model that is no longer in the catalog is reported once in the NVIDIA NIM output log instead of on every request. Pick a current model in the VS Code Settings UI or `settings.json` to clear the warning.

## [1.12.0] - 2026-11-16

### Added

- The NVIDIA NIM status bar item now shows what the model is doing while a reply is generated: how long it has been waiting for the first token, the latest reasoning sentence while it thinks, and the output speed while it writes. The item keeps a steady width while it updates, so it does not shift the rest of the status bar, and its hover stays still instead of flickering on every update. This is the only live feedback in Copilot sessions, where the chat shows the reply only after the model finishes. When the reply ends, the status bar adds the time to first token and the generation speed in tokens per second next to the context usage, with details in the hover.

### Changed

- Maximum output tokens per response can now be set up to 262,144 in the VS Code Settings UI and `settings.json`, matching the 262K-output models in the model list.
- Conversation summarization and image analysis now reserve a larger response budget on models that always think before answering, preventing long reasoning steps from cutting off summaries or image descriptions.
- `NVIDIA NIM: Save Last Turn Report` now records the exact reasoning effort level sent to MiniMax M3.1 Flash and DeepSeek V4.1 Flash instead of leaving it blank or only reporting that thinking was on.

### Fixed

- Background network retries now count toward your per-turn request limit so unstable connections stop at the configured retry cap instead of stalling, and token usage in the status bar is preserved when an automatic retry stops at that limit.
- Failover restarts now skip models that NVIDIA already reported as retired during your session (restarting from the first active backup after backoff, keeping every configured restart attempt available when a backup also hits transient rate limits or timeouts, and stopping immediately if every backup is also retired), and learned context window limits stay separate when you switch API keys.
- Replies that start with blank lines before the Thinking block no longer trap the final answer inside Thinking, repeated output is stopped cleanly both mid-stream and at the end of a stream while preserving any useful answer text already generated before the loop (and recording only delivered text in the last turn report) without treating Markdown horizontal rules as unfinished sentences, and malformed tool calls inside Thinking are now retried instead of ending the turn with an empty reply.
- Tool calls that supply the target arguments (such as a file path, search query, or terminal command) while omitting a summary or description note are now recovered automatically instead of failing validation, and Windows paths starting with a backslash are preserved intact when parsing tool arguments.
- Alternating read and search loops (such as calling two inspection tools back and forth with identical arguments) are now detected and stopped while normal read-edit-read workflows—including symbol renames, notebook cell runs, Copilot edits, terminal reads, and custom MCP actions—continue uninterrupted without blocking repeated file reads, and loop recovery across separate chats no longer collides.
- Example tool calls and JSON inside Markdown code blocks—including blocks inside lists, task lists, and blockquotes—stay plain text instead of triggering tool calls, while standalone JSON code-block tool calls (such as line-range file reads, single-argument file or command calls that end a reply, including after a short lead-in sentence, and error checks with file path lists) are recovered automatically, and web fetch, image viewer, and issue lookup tools are no longer misclassified as workspace file readers.
- Requests rejected for oversized payloads (HTTP 413), unsupported media formats (HTTP 415), or content safety screening and validation (HTTP 422) now show clear, specific error messages instead of a generic invalid-request failure, conversation compaction now recovers when NVIDIA reports context limits via HTTP 413 or 422, and trimming very long tool-heavy conversations keeps the matching assistant tool call alongside the final tool result.
- API keys and bearer tokens are now redacted from status bar error tooltips if an error message includes credentials.

## [1.11.0] - 2026-11-09

### Added

- NVIDIA NIM models are now available in VS Code's separate Agents window (VS Code 1.145 or later), not just in the regular chat view.

### Changed

- `NVIDIA NIM: Save Last Turn Report` now includes your timeout, retry and fallback settings, so a bug report no longer needs a follow-up question about them.

## [1.10.1] - 2026-11-04

### Fixed

- Mistral Large 4 no longer fails with "NVIDIA NIM rejected the request" when Copilot Chat asks it to continue a reply it already started. It now picks up where that reply left off.
- Mistral Large 4 no longer fails with "NVIDIA NIM rejected the request" after viewing several images at once with `view_image`. The images now reach the model together after all tool results.
- Long chats with many screenshots no longer break on Mistral Large 4, MiniMax M3.1 Flash, Muse Glimmer, Step 5 Preview, and Nemotron 3.5 Super VL. NVIDIA accepts at most 8 images per request on most of them and 13 on Nemotron, counting the whole conversation; older images over that limit are now replaced with a short note, and the newest ones still reach the model.
- A GIF, BMP, TIFF, or SVG image in a chat no longer breaks every following request with "Unsupported media type". NVIDIA NIM only reads PNG, JPEG, and WebP, so other formats are replaced with a short note telling the model the image was left out. GIFs that VS Code already converted, such as ones opened with `view_image`, still reach the model.

## [1.10.0] - 2026-10-30

### Added

- Mistral Large 4 is now in the model list: a large multimodal model with a 1M-token context window, up to 262,144 output tokens, tool calling, and image input. It always reasons and shows its reasoning in the Thinking block; Reasoning Mode offers `Low`, `Medium`, and `High`. It scores 26 on the Artificial Analysis Intelligence Index v5.

## [1.9.3] - 2026-10-29

### Removed

- GLM 5.3 is removed from the model list. NVIDIA retired it on October 28, 2026, and it no longer answers requests. If it was set as your backup or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer. GLM 5.3 Flash stays in the list.

## [1.9.2] - 2026-10-27

### Fixed

- Step 5 Preview no longer stops mid-turn when NVIDIA's server strips the closing tags from `<parameter name="...">` tool arguments, and any earlier turns with leaked parameter lines are cleaned from conversation history automatically.

## [1.9.1] - 2026-10-24

### Fixed

- Step 5 Preview no longer stops mid-task in multi-step agent sessions by replying with `(empty message)`, `[Request interrupted by user]`, or raw `<parameter=...>` tags instead of running the next tool. Earlier empty or interrupted assistant turns are left out of the conversation history sent to the model, echoed placeholder lines and whitespace-only replies are retried automatically, and malformed tool argument tags with stray quotes are parsed and executed cleanly.

## [1.9.0] - 2026-10-23

### Added

- MiniMax M3.1 Flash is now in the model list: a fast multimodal model with a 262,144-token context window on NVIDIA NIM, up to 65,536 output tokens, tool calling, and image input. Reasoning Mode offers `Low`, `Medium`, `High`, `XHigh`, and `Max`, and its thinking is adaptive so short questions can be answered without a long delay while harder tasks show their reasoning in the Thinking block. It scores 43 on the Artificial Analysis Intelligence Index.

### Fixed

- When a conversation exceeds the model's context window and NVIDIA returns its newer structured error response, the extension now recognizes it as a context limit error and shortens the conversation automatically instead of stopping the turn.

## [1.8.1] - 2026-10-21

### Removed

- Nemotron 3 Super is removed from the model list. NVIDIA retired it on October 19, 2026, and it no longer answers requests. If it was set as your backup or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer. Nemotron 3.5 Super VL stays in the list.

## [1.8.0] - 2026-10-16

### Added

- When NVIDIA announces that a model will be retired, its name in the model picker shows how many days are left, for example "GLM 5.3 (retires in 15 days)". In Local chat sessions the model's details also show a warning with the exact date. The count updates at midnight UTC. On the retirement day the name says "retires today", and after that it says "retired".
- Nemotron 3 Super and GLM 5.3 now show a countdown in the model picker. NVIDIA retires Nemotron 3 Super on October 19, 2026, and GLM 5.3 on October 27, 2026. Pick another model before then. If one of them is set as your backup or summarization model, change it in the Settings UI or `settings.json`.
- In Local chat sessions, NVIDIA NIM models show a lightning bolt icon in the model picker and on the model button, so they are easy to tell apart from other providers. Models that NVIDIA is about to retire show a warning icon instead. Copilot sessions keep the default icon.

## [1.7.0] - 2026-10-15

### Added

- Step 5 Preview from StepFun is now in the model list. It has a 1M-token context window, up to 262,144 output tokens, tool calling, and image input. It always reasons, and its reasoning appears in the Thinking block; there is no Reasoning Mode to choose, because NVIDIA's endpoint does not let it be turned down or off. It scores 44 on the Artificial Analysis Intelligence Index. It is a preview model, so NVIDIA may withdraw it on short notice.
- Nemotron 3.5 Super VL is now in the model list: NVIDIA's Super model with image input, a 1M-token context window, up to 131,072 output tokens, and tool calling. Reasoning Mode offers `None`, `Low`, and `High`; `Low` caps reasoning at 8,192 tokens, because NVIDIA's own low-effort switch makes no difference on this model. It scores 26 on the Artificial Analysis Intelligence Index.

### Changed

- Nemotron models in the model picker no longer show their parameter count: Nemotron 3 Ultra 550B is now Nemotron 3 Ultra, and likewise for Nemotron 3 Super, Nemotron 3.5 Lightning, and Nemotron 3.5 Super VL. Your selected model and settings are not affected.

### Removed

- Kimi K3 is removed from the model list. NVIDIA retired it on October 15, 2026, and it no longer answers requests. If it was set as your backup or summarization model, the default model is used instead; pick another one in the Settings UI or `settings.json` if you prefer.

### Fixed

- Long chats with screenshots no longer run past the model's context window unnoticed. Images were counted by file size, so a typical screenshot cost about eight times more than the extension expected. They are now counted by their size in pixels, the way the models charge for them. Muse Glimmer, with the smallest window, was hit hardest: it answered such requests with a server error instead of having the conversation shortened.
- Context usage is counted more accurately in conversations with many short messages or many tools, so long agent sessions are shortened before they overflow rather than after.
- The README no longer says NVIDIA NIM models work in VS Code's separate Agents window. They do not yet. The models do work in Copilot sessions in the regular chat view, and the README now explains how to turn that on.

## [1.6.1] - 2026-10-14

### Fixed

- Answers that end with a code block keep their closing fence. Before, the last three backticks could be dropped, leaving the block unclosed.
- Screenshots and other images returned by tools now reach models with image input. Before, the model received the raw image bytes as text, cut off at the tool output limit, which also wasted context. Models without image input get a short note that an image was returned.
- Models that write tool calls as text handle more cases. A call split across chunks inside its tool name is no longer printed into the chat, an example tool call inside a code block is no longer run, a real call that follows such an example is no longer missed, and a call that is cut off only after its last argument is still run.
- When a long conversation is summarized to fit the model, your latest message is always kept word for word. Before, a very long message, such as a pasted file, could be folded into the summary along with your question. A message too large for the model on its own, such as a huge attached log, still goes into the summary, keeping its end, where the question usually is.
- A short "first token" timeout no longer cuts off requests that are waiting out a rate limit. Before, if NVIDIA asked to retry after a pause longer than the timeout, the request failed with a "no data received" timeout instead of retrying.
- A model setting left empty or set to a non-text value in `settings.json` now falls back to the default model. Before, it could make every chat request fail.
- When an old part of a long conversation is too large to summarize in full, the oldest turns are now the ones left out. Before, the turns just before the kept recent messages were cut instead, so the summary could miss what happened most recently.
- With several API key groups, a model whose key group was removed or changed now asks for a key instead of quietly using the key of another group, which could send the request under a different account.
- With "Log User Messages" on, saved session logs now stay within their size limit. Before, full request bodies, images included, could pile up in memory. A very large request is saved as its latest part, and request bodies are dropped before the technical events needed to diagnose a problem.
- Agent sessions no longer get a "you have repeated the preamble" correction just because several replies open the same way, such as "Now I'll…" or "Here is…". The correction now counts only replies that stop at an announcement like "Let me check the page:" without doing it. Each new message you send also gets its own allowance of these corrections, instead of one allowance for the whole session.
- The troubleshooting guide's steps for making Local the default chat mode were incomplete: VS Code could still move every new chat back to Copilot after you picked Local. The guide now lists both settings to turn off, how to bring back a missing Local option, and what to do when your organization controls it.

## [1.6.0] - 2026-10-11

### Added

- When a reply comes back with raw template tokens such as `<|close|>` scattered through the text, a short note now follows it saying the model's deployment on NVIDIA's side is likely producing corrupted output and that switching models should help. Tokens inside code blocks or inline code are ignored, so replies that discuss chat templates are not flagged.
- The troubleshooting guide now explains the Copilot and Local chat modes: recent VS Code builds can move chat to Copilot on their own, where Context Size is missing and replies appear only once finished. It shows where to switch back to Local and how to make Local the default.

### Changed

- When a model is at capacity ("ResourceExhausted"), your next message goes to the model you picked again instead of staying on the backup model for two minutes. These overloads usually clear within seconds, and the request still moves to the backup right away if the model is still busy.

### Fixed

- Models no longer see the extension's own chat notes, such as the note about a repeated tool call, in the conversation history. Some models copied them into their later replies.

## [1.5.0] - 2026-10-10

### Added

- Save Last Turn Report now records which tools the model called, whether the turn followed tool output or a new message, and whether it came from a Copilot agent session or a local chat session. This makes agent sessions that stop after a tool call easier to diagnose.

### Changed

- When Save Session Logs or Save Last Turn Report finds nothing to save, the message now explains that with several VS Code windows open, Copilot agent sessions are recorded in the window you opened first.

### Fixed

- When a reply stalls or gets cut off while the model is still thinking, the model now picks up from the end of its own reasoning. Before, it never saw that reasoning, started the whole think over, and on slow models with a high reasoning level this could repeat until the turn came back empty and moved to another model. The same applies when a model finishes thinking without an answer or a tool call.
- The extension's internal recovery messages no longer contain bracketed tags such as `[NIM_LOOP_BREAKER]`. Models read those tags and sometimes discussed them in their reasoning instead of continuing the task.
- When a model's thinking starts repeating itself and is stopped, it now gets a short instruction to move on rather than being told to continue output it never wrote.
- When an NVIDIA NIM model is at capacity ("ResourceExhausted"), the request moves to your backup model right away instead of retrying the busy model for several seconds first. The busy model is then skipped for two minutes, so the following turns in an agent session do not wait on it again.

## [1.4.1] - 2026-10-05

### Fixed

- Nemotron 3 Super 120B is back in the model picker. Version 1.4.0 removed it after NVIDIA retired it on October 3, 2026, but NVIDIA restored it a day later and it works normally again. Nemotron 3.5 Lightning 30B stays the default backup and summarization model.
- The reasoning level can now be chosen in Copilot agent sessions too, not only in local chat sessions. VS Code 1.140 only offers that choice for models that use its standard name for it. A reasoning level you picked earlier resets to the default once after updating. Context Size stays available in local chat sessions only, since Copilot agent sessions do not support it for any model.

## [1.4.0] - 2026-10-03

### Changed

- Nemotron 3 Super 120B is no longer offered. NVIDIA retired it on October 3, 2026, and it now rejects every request. Nemotron 3.5 Lightning 30B takes its place as the default backup model and as the model that summarizes older conversation history. If you had chosen Nemotron 3 Super for either setting, the extension switches to Lightning on its own.
- A model that NVIDIA has retired is now remembered for the rest of the session. After the first failure, later steps go straight to the backup model without calling the retired one, the fallback notice appears only once instead of on every step, and the model is removed from the model picker. Restarting VS Code clears this.
- When a model finishes thinking but writes no answer and calls no tool, the extension now asks the same model once to act on its reasoning. Before, the turn was treated as empty right away and moved to another model with the whole conversation.
- Repeated identical tool calls are now limited across the whole task instead of within a single reply, which stops agents that keep re-reading the same file step after step. The same call (same tool, same arguments) can run up to 4 times; the next copy is dropped and the model is asked to move on. The count resets as soon as the model uses a different tool or you send a new message. Change or disable the limit with `nvidia-nim.tools.maxConsecutiveIdenticalCalls` in the Settings UI or `settings.json` (the default went from 3 to 4, and a value of N now allows exactly N identical calls).

### Fixed

- Edit tool calls that omit the model's short description of the change now run instead of failing. The extension fills in a neutral description and lets the edit proceed, so long conversations no longer spiral into "your request failed" when the model drops that field.
- Asking the model to read a file it already read in the same task no longer stalls the turn. The read simply runs again; before, the repeat was silently discarded and the turn could fail after several retries and fallbacks.
- A tool call that still arrives with a missing argument is passed through so the tool's own precise error reaches the model, which can correct the call within the same task. Before, the extension retried the whole turn on its own and could burn through every model in the fallback chain.
- An edit that gets cut off mid-way, because the connection dropped, the stream stalled, or the reply hit the output limit, is no longer applied with only part of its content. The extension asks the model to send the call again instead.
- When the model keeps asking for a tool call that was stopped as a loop, the chat now says so and tells you to send a new message, instead of ending with an empty reply.

## [1.3.0] - 2026-09-29

### Added

- The model picker shows each NVIDIA NIM model's full context window. Before, it showed a slightly smaller number with the extension's safety reserve taken off. The context usage indicator in the chat measures against the same full window.
- Models with a large context window get a "Context Size" option in the model picker, next to the reasoning mode. Pick 128K, 256K, or 512K to keep requests smaller and faster; Copilot then summarizes the conversation sooner. The full window stays the default, so nothing changes until you pick a smaller size.

### Changed

- A 503 from NVIDIA now waits about three times longer before the next try, so a brief overload has time to clear. A dropped connection and a rate limit keep the shorter pause.
- Nemotron tool turns use a temperature of 0.6. Parallel tool calls stay available.
- A reasoning mode the model does not support, including "on" and "auto", maps to the closest mode that model does support.
- A read that omits a line range now covers up to 2000 lines from the start line.
- Loop reminders and invalid-tool retries ask the model to continue the task. They no longer open with "hey you got stuck" or "Retry NOW".
- Muse Glimmer's reasoning options now match NVIDIA's list: None, Minimal, Low, Medium, High, and Max. A saved "xhigh" choice becomes Max.
- Kimi K3 no longer offers "None" for reasoning, because the model always thinks. A "None" setting from before uses Low.
- A temperature above 1, from settings or from another extension, is lowered to 1, the highest value NVIDIA accepts for these models.
- DeepSeek V4.1 Flash can now write up to 256K tokens per reply, NVIDIA's default for this model, so long reasoning is less likely to cut the answer short. In return, Copilot starts summarizing a very long DeepSeek conversation a little sooner.
- Reasoning is now on by default: High for every model, and Medium for Nemotron 3.5 Lightning, whose thinking shares the answer's token budget. A Reasoning Mode you already picked for a model in the model picker is kept. To go back to no reasoning, set Reasoning Mode to None in the picker, or `nvidia-nim.reasoning.mode` to `none` in the Settings UI or `settings.json`.

### Fixed

- Nemotron 3 Super and Ultra no longer ask for longer answers than NVIDIA allows. Their answer limit is now 32K tokens.
- Kimi K3 requests no longer include a sampling option that the model does not accept.
- Earlier reasoning from the conversation is passed back to the model more reliably, which Kimi K3 needs for multi-step tool work.
- The `nvidia-nim.reasoning.mode` setting takes effect again. Before, the model picker's own default always won, so changing the setting did nothing. The setting is now the picker's preselected Reasoning Mode, and changing it updates the picker right away.
- Conversation summaries and image analysis run with reasoning off, so thinking can no longer use up their short reply.
- A reply that stalls in its first few words is kept and continued. Before, a reasoning model that stalled before its answer got going could fail the turn and lose that text.
- A reply cut off by a dropped connection now continues instead of ending the turn. If NVIDIA closes the stream before sending its completion marker, the extension keeps what was already written and asks the model to pick up from there.
- A tool call written as JSON text, or inside a json code fence, is executed. Ordinary JSON stays in the chat, including an unfinished wrapper around a nested object that looks like a tool call. A fenced tool call still runs when the reply ends before the closing fence.
- A plan that a reasoning model writes around a tool call stays in the thinking block, including the text after that call. The call itself still runs. A reply with no tool call is still shown in the chat.
- Reasoning is no longer cut off because a short phrase, such as the name of a tool, comes up a few times. The stream still stops when the same paragraph comes back with different words, or when one sentence repeats many times. The visible answer is unchanged.
- A report that repeats a short section label, such as "Specific Issues" or "Recommendations", is no longer treated as a loop. The same label printed again and again on consecutive lines still stops the stream. A code signature quoted a few times in reasoning no longer restarts that reasoning; the same line printed in a row still does.
- "Let's", "I'll", and "users'" no longer hide the following XML tool call. A snippet written as return'...' stays text.

### Removed

- Sampling penalty settings are gone, and those penalties are no longer sent with a request.
- The extension no longer adds its own tool or formatting instructions on top of Copilot's system prompt.

## [1.2.0] - 2026-09-22

### Added

- Added DeepSeek V4.1 Flash to the curated model catalog with 1M context window, tool calling, vision support, and reasoning modes.

### Changed

- Updated Artificial Analysis Intelligence Index scores across the curated catalog to the v4.3.2 benchmark release.

## [1.1.2] - 2026-09-21

### Removed

- Removed DeepSeek V4 Flash 0731 from the catalog following its removal from NVIDIA NIM upstream endpoints.

## [1.1.1] - 2026-09-18

### Added

- Added structured GitHub issue reporting forms with model and reasoning mode selectors, plus direct attachment support for diagnostic session logs and turn reports.
- Added a contributing guide covering local development setup, testing standards, and issue submission guidelines.

### Changed

- Updated project documentation, navigation links, and release guidelines.

## [1.1.0] - 2026-09-18

### Added

- Failover chain restarts now recover from transient server overloads (HTTP 529, 503, 429) and connection drops in addition to timeouts. If every backup model encounters a transient error before any answer is printed, the extension pauses with backoff and retries from the original model (up to `nvidia-nim.fallback.maxChainRestarts` times).
- Added instructions and configuration tuning recommendations for running autonomous agent workflows in the VS Code Agents window (`chat.agentHost.byokModels.enabled`).
- Added automated twice-daily tracking of the upstream NVIDIA NIM model catalog via GitHub Actions. Changes and new models in the NGC registry are detected automatically to accelerate fast-track model releases.
- Expanded continuous integration (CI) testing across Linux, Windows, and macOS with concurrent run cancellation and cross-platform line ending normalization.

### Fixed

- Added exponential backoff to in-stream transient retries on server overload and network interruptions. When an upstream model node returns a temporary service unavailable or overload error during response generation, retries now pause with increasing intervals instead of firing immediately, giving server queues time to recover before failover or chain restart.
- Fixed agent narrative loops where models narrate intended actions (such as repeated "Let me check..." preambles) in chat instead of executing tools. The system prompt now strictly instructs models to invoke tools immediately when actions are required.
- Added language-agnostic prefix repetition detection across turns and attempts. When a model repeats planning preambles across attempts or turns without invoking tools, the extension detects the loop regardless of language or word choice and nudges the model to execute the action immediately.
- Prevented repetitive preamble text from polluting subsequent attempt history during retries, stopping models from imitating their own unexecuted planning loops.
- Expanded suspension punctuation detection (including ellipses and dashes alongside colons) so that incomplete thoughts and trailing preambles are reliably recovered with an immediate action nudge.
- Fixed stream termination checks in repetition detection. Final streaming fragments without newlines are now reliably evaluated when the answer finishes.
- Prevented single-line code snippets from falsely putting repetition tracking into code block mode.
- Fixed false positive loop detection on code comment dividers and markdown tables. When models generated lines containing repeated hyphens, equal signs, or table separators (such as PEP-8 section headers), the periodic loop scanner previously mistook them for infinite loops and prematurely aborted the stream. Divider patterns up to 120 characters and composite pattern aliases are now properly recognized as valid formatting.
- Fixed an intermittent failure in cross-platform test suites on macOS where custom error object assertions triggered a stack limit error in the test runner.
- Model list updates now reach existing installations on their own. Adding, removing, or adjusting a curated model invalidates the cached list on the next start, so new models appear in the picker without running Refresh Models by hand.

## [1.0.1] - 2026-09-16

### Fixed

- Fixed intermittent "NVIDIA NIM API key is not configured" errors occurring during background Copilot agent turns. Background model updates in VS Code no longer accidentally wipe in-memory API key bindings.
- Preserved active API key bindings across automatic fallback hops when primary models encounter rate limits or connection errors.

## [1.0.0] - 2026-09-16

### Added

- Added GLM 5.3 (`z-ai/glm-5.3`) to the model catalog and fallback options. Features a 1,048,576 token context window, 65,536 maximum output tokens, native tool calling, and selectable reasoning effort modes (`Low`, `High`, `Max`) where `Low` produces instant answers without a reasoning delay.
- After every backup model times out with no visible answer, the extension restarts the failover chain from the original model. How many extra passes is `nvidia-nim.fallback.maxChainRestarts` (default 2, Settings UI and `settings.json`).
- Added setting to disable fallback on initial response timeouts (`nvidia-nim.fallback.onFirstTokenTimeout`, default true). When disabled, long prefill or server queue delays will not trigger switching to secondary models.

### Changed

- The first response timeout (`nvidia-nim.fallback.firstTokenTimeoutSeconds`) and stream idle timeout (`nvidia-nim.network.streamIdleTimeout`) settings now accept values up to 3600 seconds (1 hour).

### Fixed

- If a model stalls after it has already started answering, the turn no longer dies with a stream timeout. The extension keeps the partial reply and nudges the same model to continue (up to `nvidia-nim.generation.maxLoopContinues` times).
- Fixed runaway character and punctuation loops (such as infinite repeating exclamation marks) bypassing repetition detection. Streaming now immediately trips and halts when character or short pattern runaways occur.
- Integrated repetition detection into reasoning streams, preventing models from looping indefinitely behind the "Analyzing" spinner and burning tokens.
- Cross-turn agent tool loops now automatically escalate to an explicit stop instruction rather than repeatedly injecting soft nudges across turns.
- Stalled streams no longer wait up to 10 minutes before timing out on large context models. The stream idle timeout setting is now strictly honored, allowing stalled connections to abort and fail over to the backup model promptly.
- Initial stream connections that hang indefinitely before HTTP headers are received now time out promptly, triggering automatic failover to the configured fallback model.
- Fixed first response timeout (`nvidia-nim.fallback.firstTokenTimeoutSeconds`) being inadvertently restricted by the stream idle timeout (`streamIdleTimeout`). Setting a longer first response timeout now reliably grants models extra prefill time before the first token arrives without being clamped by inter-chunk idle limits.
- Diagnostic session log exports now include network timeout and retry configurations (`streamIdleTimeout`, `maxHttpRetries`, `maxEmptyStreamRetries`, `maxTotalFetchAttempts`, `firstTokenTimeoutSeconds`, `maxChainRestarts`).
- Fixed failover callout notices leaking into conversation history. Assistant messages in conversation history now have fallback banners stripped before being sent to the model, preventing models from mimicking or repeating fallback notices in subsequent turns.

### Removed

- Removed deprecated legacy settings `nvidia-nim.reasoningMode` and `nvidia-nim.showReasoning`.
- Removed non-functional `nvidia-nim.reasoning.showInChat` setting. Reasoning process is natively displayed in Copilot Chat via collapsible thinking blocks.
- Removed obsolete `nvidia-nim.tools.autoRepairArguments` and `nvidia-nim.tools.autoRetryInvalidCalls` settings. Argument repair and invalid call recovery are now always active by default.
- Removed redundant fallback trigger settings `nvidia-nim.fallback.onRateLimit`, `nvidia-nim.fallback.onModelUnavailable`, and `nvidia-nim.fallback.onEmptyStream`. Failover for rate limits, unavailable models, and empty responses is now unconditionally active whenever fallback is enabled.
- Removed redundant `nvidia-nim.generation.autoContinueOnLoop` setting. Auto-continue after loops, hanging colons, or stalled streams is now controlled directly by `nvidia-nim.generation.maxLoopContinues` (setting `0` disables auto-continue).
- Removed redundant `nvidia-nim.tools.suppressDuplicateReads` setting. Suppression of duplicate read-only tool calls is now always active to protect agent workflows.
- Removed redundant `nvidia-nim.context.autoCompactOnOverflow` setting. Automatic conversation compaction on context window overflow is now always active.
- Removed unused `nvidia-nim.developer.logTimingBreakdowns` setting. Generation timing metrics are included directly when debug logging is active.
- Removed DeepSeek V4 Pro 0813 (`deepseek-ai/deepseek-v4-pro-0813`) as it has been discontinued on NVIDIA NIM.

## [0.11.1] - 2026-09-13

### Added

- Added a user-configurable connection attempt budget setting (`nvidia-nim.network.maxTotalFetchAttempts`, default 6, range 2 to 30) to control total connection attempts across retries, history compaction, and fallback switches in a single turn.

### Fixed

- Automatic model failover is now guaranteed dedicated connection attempts when switching away from an overloaded primary model, preventing retries from exhausting the turn budget before the backup model can run.
- Non-file inspection tools such as diagnostics and test runners are no longer mistakenly treated as duplicate file reads and dropped during complex agent turns.
- In-turn retries triggered by malformed tool calls are now capped at two attempts before switching to a fallback model.
- Model reasoning is now streamed in real time to the thinking display instead of being buffered until the first answer word arrives, eliminating long perceived freezes during deep thinking phases.

## [0.11.0] - 2026-09-12

### Added

- Added GLM 5.3 Flash (`z-ai/glm-5.3-flash`) to the model picker and fallback options. Features a 1,048,576 token context window, vision support, native tool calling, and selectable reasoning effort modes (`Low`, `High`, `Max`) where `Low` produces instant answers without a reasoning delay. Repetition and frequency penalties are ignored to prevent associative drift on long responses.

## [0.10.3] - 2026-09-12

### Added

- How many times the extension nudges a stuck reply in one turn is now a setting: `nvidia-nim.generation.maxLoopContinues` (default 2, Settings UI and `settings.json`). How many identical tool calls in one reply are allowed before extras are dropped is `nvidia-nim.tools.maxConsecutiveIdenticalCalls` (default 3).

### Fixed

- Repeated tool calls no longer abort the chat or hop to the backup model. Extra identical calls in one reply are still dropped, and the tools that already went out still run so the agent can keep working.
- If the model gets stuck in a loop, hangs on a trailing colon, or repeats the same tool, the extension nudges it to keep going (up to twice in the same turn) instead of stopping or switching models. A second warning is sent if the first one did not break an inter-turn loop.
- Looping planning text with line breaks is now stopped the same way as a run-on paragraph. A Super 120B-style "we'll re-read the file" cycle no longer finishes as a normal answer.

## [0.10.2] - 2026-09-11

### Removed

- Removed MiniMax M3 from the model picker and automatic fallback choices because NVIDIA removed it from the NIM model catalog.

### Changed

- Updated Artificial Analysis Intelligence Index scores across documentation to v4.3 benchmarks (Kimi K3 at 44 down to Nemotron 3.5 Lightning at 14).

### Fixed

- Repeated identical tool calls now stop after a breaker nudge instead of continuing indefinitely in Agent Mode.

## [0.10.1] - 2026-09-05

### Fixed

- **Rate-limit and overload errors now keep NVIDIA's response text.** After the last retry, Copilot Chat can show the service's own message instead of a generic HTTP status.
- **Long chats with images summarize the actual text.** Compaction no longer feeds the summarizer a JSON blob of each text part.
- **An empty model list is no longer treated as a finished cache.** If a refresh comes back with no curated models, the next request fetches again instead of leaving the picker blank.
- **Two tool calls in one stream are not dropped when the API omits `index`.** Each call gets its own slot instead of colliding on slot 0.
- **Unsupported reasoning modes log a warning.** Reasoning still turns off for that request, but the Output channel records which mode was rejected and what the model supports.
- **Default model sampling parameters match NVIDIA specifications.** Models in the catalog now default to temperature 1.0 and top_p 0.95, matching build.nvidia.com recommendations and preventing repetition loops caused by greedy sampling.

### Changed

- **Turn retries are classified once, then applied.** Overflow compaction reuses the same recovery budget as a fresh request and no longer pops a toast from inside the retry engine; the notice still appears from the chat layer.

## [0.10.0] - 2026-09-04

### Fixed

- **File-read tool calls no longer fail for missing line numbers.** If the model names a file but omits `startLine` / `endLine`, the extension fills a default range and sends the call to Copilot. Calls that are still invalid (for example missing `filePath`) are retried with the model, not printed as a rejection in chat.
- **Recoverable stream failures stay with the model.** A repetition loop, a truncated reply, or a safety filter after some text (with no tool call) now nudges the model instead of printing a diagnostic notice in chat. A bad tool call that cannot be repaired is retried, then handed to the backup model as an invalid-tool failover, instead of ending the turn silently.
- **An unsupported reasoning mode no longer silently upgrades itself.** If the requested mode is not in the model's supported list, reasoning is turned off for that request instead of switching to the first available effort level.
- **NVIDIA NIM: Save Last Turn Report now saves the last turn report.** Both save commands previously produced the same session-log file. The turn-report command now writes its own report file, and each command explains when there is nothing to save yet.
- **Context overflow now retries with a full remaining budget.** After history is compacted, empty-stream and invalid-tool recovery still run, and the same-turn loop breaker still applies even if auto-continue is off.
- **A failed overflow compaction still tells you to start a new chat.** The error is no longer a raw server 400 with no recovery hint.

### Changed

- **Settings you change now take effect cleanly on your next message.** The extension takes one snapshot of your settings per request, so editing a setting while a response is streaming no longer changes how that in-flight reply is assembled or retried.
- **Recovery after history compaction is more consistent.** The follow-up attempt after context is compacted now uses the same retry policy as a fresh request, with one predictable recovery budget shared by retries, compaction, and failover hops.
- **Tool-enabled MiniMax (and similar models) now get the same visible-reply hygiene as the rest of the catalog.** They are instructed not to emit XML section wrappers or Copilot content-ref links.
- **Context overflow retry now follows the same recovery path as a normal turn.** After the history is compacted, the reply can still recover from an empty stream or a bad tool call, and the Copilot token widget is updated.
- **Streamlined turn execution and history compaction.** Improved reliability during long conversations: history compaction before a turn and after a context overflow share the exact same budgeting formula and compaction engine.
- **Enhanced tool calling and response handling.** Tool argument repair and validation have been restructured into dedicated components for cleaner error handling and duplicate prevention across multi-turn sessions.

## [0.9.7] - 2026-09-02

### Fixed

- **A skipped fake tool call no longer ends the turn.** If the model keeps calling something that is not a Copilot tool, the extension retries more than once and then failsover instead of stopping after a preamble.

## [0.9.6] - 2026-09-01

### Fixed

- **Temporary NVIDIA overload no longer ends the chat.** If the service is briefly overloaded, the extension retries the same model and, if needed, continues on the backup model. This still works when the model had already printed some text and then retried a bad tool call. The reply should continue instead of stopping with an error.

## [0.9.5] - 2026-08-30

### Changed

- **Nemotron 3.5 Lightning is back in the picker.** It no longer shows as Unavailable. If the old label is still there, run **NVIDIA NIM: Refresh Models** from the Command Palette.

### Fixed

- **Repeating paragraphs without line breaks are stopped.** If a model starts cycling the same paragraph, the stream is cut off. By default the extension then nudges the model to keep working instead of spinning until Copilot asks you to continue.

## [0.9.4] - 2026-08-29

### Added

- **Save Session Logs.** Command Palette **NVIDIA NIM: Save Session Logs** writes a JSON file of recent turns and technical events to Downloads. Debug logging does not need to be on first. **Save Last Turn Report** still works as an alias.
- **Optional extra debug.** Settings `nvidia-nim.developer.logStreamChunks` and `nvidia-nim.developer.logUserMessages` (off by default) can include stream chunks and outgoing message bodies. Ordinary debug output stays technical-only.

### Changed

- Stream chunks and outgoing request bodies no longer appear just because debug logging is on. Turn those two settings on if you need them.

## [0.9.3] - 2026-08-29

### Added

- **Last turn report.** Command Palette **NVIDIA NIM: Save Last Turn Report** writes a short JSON report of the latest chat hops to Downloads, so a failed turn can be attached to an issue without enabling debug logging first.

### Changed

- User docs are split into topic guides (getting started, models, failover, tools, context, configuration, troubleshooting).
- The install package no longer ships test-coverage reports.
- If the usual text backup model is missing, failover tries other healthy models instead of giving up.
- Network failures can fail over, and the in-chat notice says whether it was a network, server, overflow, or rate-limit problem.
- Thinking-only replies can fail over to another model instead of mixing two models in one answer.
- Image analysis uses the configured vision backup model.
- Unknown Copilot reasoning modes map to a supported mode instead of silently turning reasoning off.

### Fixed

- Replies cut off at the token limit can continue once, or show a short notice.
- A trailing colon no longer misses the "keep going" retry when it was split across stream chunks.
- Stream error objects from NVIDIA are no longer ignored.
- Oversized chats compact once before switching models.
- Oversized images are rejected with a clear error instead of being dropped.
- A missing API key fails the turn instead of looking like an empty assistant reply.
- Clearing the API key also refreshes the model list.

## [0.9.2] - 2026-08-28

### Removed

- **Step 3.7 Flash is gone.** NVIDIA retired that endpoint. Pick another model if you still had it selected.

### Changed

- Default text backup and summarization model is **Nemotron 3 Super 120B**. Default vision backup is **Muse Glimmer**. MiniMax M3 stays in the picker.
- **Nemotron 3.5 Lightning** showed as Unavailable in the picker while still selectable (restored in 0.9.5).
- README and docs include Artificial Analysis Intelligence Index scores for the curated models.

### Fixed

- Retired models (HTTP 410) fail over instead of killing the turn.
- Tool-argument repair no longer invents file paths from nearby chat text.
- Huge stream lines cannot hang the connection.
- API key, settings, and log handling are safer (keys stay out of logs, untrusted workspaces skip auto-migration).
- Marketplace version badge is no longer stuck on an old number.

### Security

- Pinned a transitive dependency (`minimist`) to a known-good version.

## [0.9.1] - 2026-08-27

### Added

- **DeepSeek V4 Pro 0813** in the model picker: about 1M context, large output, tool calling, and High / Max reasoning.

## [0.9.0] - 2026-08-26

### Added

- **Nemotron 3 Super 120B** in the model picker: about 1M context, tool calling, and None / Low / High reasoning. A solid everyday agent model.

### Fixed

- File-read tools no longer borrow line ranges from a different file in the editor. Reads start at line 1 when the model omits a range. Edit tools still use the current selection only on the matching file.

## [0.8.1] - 2026-08-25

### Fixed

- **Kimi K3 no longer errors** if you set presence or frequency penalty in settings. Those knobs are ignored for Kimi; repetition penalty still applies.
- Nemotron no longer injects hidden default penalties. Only the values you set in `nvidia-nim.generation.*` are sent.

### Changed

- **Inkling** is removed from the picker after NVIDIA retired it. A later successor can still be added without rewriting the adapter.

## [0.8.0] - 2026-08-24

### Added

- **Repetition guard.** If a model repeats the same line (default 4 times; `nvidia-nim.generation.maxRepeatedLines`, `0` disables), the stream stops instead of looping "Let me fix…". Code fences are ignored so repeated code is not treated as a loop.
- **Cross-turn loop breaker.** The same stuck preamble or tool call across several assistant turns gets a nudge to move on.
- **Sampling penalties.** Settings `nvidia-nim.generation.frequencyPenalty`, `presencePenalty`, and `repetitionPenalty`.
- **Auto-continue on loop.** `nvidia-nim.generation.autoContinueOnLoop` (default on) retries once with a "you got stuck" nudge instead of ending the turn. Turn it off to see the stop notice.

### Changed

- Nemotron sampling stays at temperature 1 / top_p 0.95. Tool replies skip the "let me…" preamble when a tool is needed.
- Reasoning from earlier turns is passed back in history where the model supports it.
- File-read tools fill missing `startLine` / `endLine` instead of failing the call.
- Idle stream timeout honors `nvidia-nim.network.streamIdleTimeout` (15–600 seconds).

### Fixed

- Logs redact API keys and Bearer tokens.
- Manage API Key no longer pastes the stored key into the input box.
- Startup no longer leaves a silent failed promise if key init races.
- Hung non-stream requests time out instead of hanging forever.
- Unknown model ids in fallback settings are skipped with a warning.
- Status bar tooltips cannot inject markdown from a model name.

## [0.7.0] - 2026-08-23

### Added

- **Kimi K3** in the picker: about 1M context, vision, tools, and None / Low / High / Max reasoning.
- **Fallback priority list.** Setting `nvidia-nim.fallback.priorityList` tries models in order before the usual text or vision backup. If every candidate fails, the error lists the chain that was tried.
- **Line-repeat stop.** `nvidia-nim.generation.maxRepeatedLines` (default 4) stops a stream that keeps printing the same line.

### Removed

- **Kimi K2.6** and **GLM 5.2** (gone from NVIDIA NIM).
- Experimental Copilot edit-tools hint UI. Token usage reporting for the context-window widget is unchanged.

### Changed

- After each reply, Copilot's context-window widget can show real token usage instead of a permanent `0 / 1M`.

## [0.6.1] - 2026-08-19

### Added

- **Vision-aware failover.** If the current model fails on a request that includes images, the backup is a vision model (`nvidia-nim.fallback.visionModel`, then MiniMax M3) instead of a text-only model.
- If you are already on the backup model and it fails, the next healthy vision model is used.

### Changed

- Kimi K2.6 showed as Deprecated while NVIDIA was returning 404.

## [0.6.0] - 2026-08-18

### Added

- Full settings trees: fallback, network, reasoning, generation, tools, context, UI, and developer.
- Timeouts you can change: stream idle timeout, HTTP retries, first-token timeout.
- A dedicated summarization model (`nvidia-nim.context.summarizationModel`) and auto-compact on overflow.
- Failover banners in chat, plus toggles for rate limit, missing model, empty stream, and timeout.
- Sampling and tool knobs: temperature, top_p, max output tokens, auto-repair arguments, retry invalid tool calls, suppress duplicate reads.
- Status bar visibility and debug / timing logs.
- Cleaner Marketplace listing: display name **NVIDIA NIM Agent**.

### Removed

- **NVIDIA NIM: Toggle Show Reasoning.** Reasoning is shown through VS Code's native thinking UI and the model picker's reasoning dropdown.

## [0.5.5] - 2026-08-18

### Added

- More reliable tool calling when the model writes tools as XML or mixed text: arguments are repaired, aliases like `path` → `filePath` are filled, and search/terminal tools are less likely to get stuck.
- Duplicate terminal or edit commands can run again (for example compile after a failed build). Duplicate file reads are still skipped.
- Extra thinking tag shapes are recognized.

### Fixed

- File edits that contain `</tool_call>` in the source no longer get truncated or dumped into chat.
- XML inside markdown code fences stays as code.
- HTTP 404 on a model fails over instead of ending the turn.
- Duplicate error stacks are no longer shown in the VS Code UI.

## [0.5.4] - 2026-08-17

### Added

- **DeepSeek V4 Flash 0731** (replaces the withdrawn Flash and Pro endpoints): about 1M context, tools, None / High / Max reasoning.
- **Nemotron 3.5 Lightning 30B**: compact fast text model, 1M context, tools, None / Medium / High / XHigh reasoning.
- HTTP 529 (service overloaded) fails over like a rate limit, with an "Overloaded" notice.

### Changed

- Default backup and summarization model became Lightning (later Super 120B in 0.9.2).
- Isolated reasoning modes no longer hide a normal reply as thinking, and the answer streams as it arrives after reasoning.

### Removed

- Original DeepSeek V4 Flash and DeepSeek V4 Pro IDs (NVIDIA withdrew them).

## [0.5.3] - 2026-08-16

### Changed

- Internal robustness: missing model adapters no longer crash the chat provider. TypeScript and tests were tightened.

## [0.5.2] - 2026-08-14

### Added

- A shared retry budget so one overloaded model is not hammered with stacked retries.
- After a too-long prompt is compacted, tool calls and thinking from the retry are kept.
- Image analysis rejects remote URLs and images over 20 MB before calling NVIDIA.
- Status bar token breakdown stays clickable.

### Changed

- Ordinary "invalid max_tokens" errors are no longer treated as "prompt too long".
- After a dropped connection, the retry nudge is a normal user turn so more models accept it.

## [0.5.1] - 2026-08-13

### Added

- **Muse Glimmer 30B**: 131k context, vision, tools, and None / Low / Medium / High / XHigh reasoning.

### Removed

- **Laguna XS 2.1** left the picker.

## [0.5.0] - 2026-07-29

### Added

- Empty NVIDIA replies are retried, then fail with a real error instead of Copilot's "Sorry, no response was returned".

### Changed

- A turn that only thinks and never answers is treated as a failure, not a successful blank reply.

## [0.4.10] - 2026-07-27

### Added

- If NVIDIA reports a smaller context limit than the catalog, later requests use that limit so the same overflow is not repeated.

### Changed

- Catalog context windows and output limits match what NVIDIA actually serves.
- Streaming, tool repair, cancellation, and token accounting are more accurate.
- Published packages are smaller (only the runtime `jsonrepair` dependency).

### Fixed

- Overflow errors report the real token counts.
- A too-long prompt is compacted at most once per request.
- API keys stay out of model metadata and logs.
- The image-analysis tool is registered with VS Code so it is available in Agent mode.

## [0.4.9] - 2026-07-23

### Fixed

- Marketplace VSIX dropped from about 12 MB to under 600 KB by excluding a local tooling folder.

## [0.4.8] - 2026-07-23

### Added

- **Laguna XS 2.1** (later removed in 0.5.1): 262k context, None / On reasoning.

### Fixed

- Laguna replies that were only text no longer hide inside the thinking block.
- NVIDIA 404 names the missing model instead of looking like a Copilot outage.

## [0.4.7] - 2026-07-17

### Added

- **Inkling** in the picker (later retired): 1M context, vision, tools.

## [0.4.6] - 2026-07-03

### Fixed

- GLM 5.2 no longer returns an empty error when reasoning is turned on.

## [0.4.5] - 2026-07-03

### Changed

- Internal split of request building, tool-call streaming, and model discovery. No user-facing behavior change intended.

## [0.4.4] - 2026-07-03

### Added

- **GLM 5.2** (later removed from NVIDIA): 1M context. Opening text is no longer trapped in the thinking block.

### Removed

- **GLM 5.1**.

## [0.4.3] - 2026-06-27

### Fixed

- Reasoning no longer leaks into the visible answer mid-stream (DeepSeek, GLM, MiniMax, Nemotron), including when code fences sit inside thinking.
- Status bar tooltip marks real API token counts as actual.

## [0.4.2] - 2026-06-27

### Fixed

- MiniMax M3 and Kimi K2.6 stream token by token instead of dumping the whole reply at the end.
- Reasoning and answer tokens in the same chunk no longer split the reply in half.
- MiniMax and Kimi honor the reasoning mode from the picker.
- Literal `<think>` in source code is not stripped from the answer.
- MiniMax `<mm:think>` blocks show in the thinking UI.

### Added

- MiniMax **Adaptive** reasoning: the model decides whether to think.

## [0.4.0] - 2026-06-26

### Added

- Status bar shows context use (for example `25.5k/262.1k`). Hover for a per-category breakdown. Color warns above 80% and 95%.

### Fixed

- Token counts for tool calls, tool results, and images were far too low, which hid Copilot's context widget on agent chats.

### Changed

- Clicking the status bar after a reply no longer refreshes models. Use the Command Palette for refresh.

## [0.3.0] - 2026-06-25

### Added

- Status bar shows token usage after each reply.
- HTTP 429 automatically retries on a lighter backup model.
- A dropped stream with no text yet is retried.
- Oversized chats are summarized instead of failing hard.

## [0.2.8] - 2026-06-25

### Added

- Kimi-style `think` tags render as collapsible thinking, not stripped text.

## [0.2.7] - 2026-06-25

### Added

- Reasoning effort in the Copilot model dropdown (None / On / High / Max, depending on the model).
- Native collapsible thinking in VS Code when the model streams reasoning.

### Fixed

- GLM and MiniMax no longer 400 on reasoning. DeepSeek High / Max actually turn thinking on.

## [0.2.6] - 2026-06-25

### Changed

- Version bump so a local VSIX install is not stuck on a cached older build.

## [0.2.5] - 2026-06-25

### Added

- GLM 5.1 reasoning.

### Removed

- Broad older families (Mistral, Qwen, Phi, Yi, Gemma, Llama-4 Scout, older Nemotron). The picker focused on DeepSeek, Nemotron, Kimi, MiniMax, StepFun, and GLM.

## [0.2.4] - 2026-06-25

### Added

- Infrastructure for custom dropdowns in the Copilot model picker (used for reasoning modes).

## [0.2.3] - 2026-06-25

### Fixed

- Temperature and reasoning options no longer overwrite each other in the request.

## [0.2.2] - 2026-06-25

### Added

- DeepSeek, Kimi, MiniMax, and Nemotron honor the selected reasoning mode.

## [0.2.1] - 2026-06-25

### Added

- Workspace setting `nvidia-nim.reasoningMode` as a default when the picker does not send a mode.

## [0.2.0] - 2026-06-25

### Added

- First reasoning support, including `nvidia-nim.showReasoning` to show hidden thinking in chat.

## [0.1.23] - 2026-04-29

### Changed

- Slightly faster chat path on plain text turns (tool parsing starts only when tools appear).

## [0.1.22] - 2026-04-26

### Added

- Extra model families in the picker (later trimmed in 0.2.5).

### Changed

- Better token estimates for CJK text. Image analysis retries on network errors.

## [0.1.21] - 2026-04-26

### Fixed

- Raw tool-control markers no longer leak into chat. Bad embedded tool calls retry once instead of printing junk.

## [0.1.20] - 2026-04-26

### Fixed

- Marketplace package no longer includes local venv, tests, docs, or TypeScript sources.

## [0.1.19] - 2026-04-26

### Fixed

- Empty `read_file` tool calls retry once instead of failing the turn immediately.

## [0.1.18] – [0.1.10] - 2026-04-25 to 2026-04-26

### Fixed

- Duplicate NVIDIA rows in Manage Models and the model picker.
- Legacy `nvidia-nim/<model>` ids and named provider groups both resolve.
- API keys from **NVIDIA NIM: Manage NVIDIA NIM API Key** are used when the Copilot group has no key yet.

## [0.1.9] - 2026-04-25

### Fixed

- Models stay selectable in Agent mode even when NVIDIA omits tool-calling metadata.

## [0.1.8] - 2026-04-25

### Fixed

- Legacy API keys migrate into VS Code's language-model provider group so Copilot's picker actually lists NVIDIA models.

## [0.1.7] - 2026-04-25

### Added

- API key field in VS Code's model provider settings.

## [0.1.6] - 2026-04-25

### Fixed

- Model picker can fetch models on demand if the background refresh has not finished.

## [0.1.5] - 2026-04-25

### Fixed

- Empty or corrupt model caches no longer leave stale picker entries.

## [0.1.4] - 2026-04-25

### Changed

- Picker shows only models discovered from NVIDIA NIM, not a copied third-party catalog.

## [0.1.3] - 2026-04-25

### Added

- First NVIDIA NIM Copilot Chat provider: streaming chat, tool calling, vision gating, SecretStorage API key, and commands to manage the key, refresh models, and open the debug log.
