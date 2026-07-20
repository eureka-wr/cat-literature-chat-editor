import test from "node:test";
import assert from "node:assert/strict";
import { parseStoryScript, serializeStoryScript } from "./storyScript.js";

test("parses explicit speakers, time rows, continuations, and automatic alternation", () => {
  const items = parseStoryScript("时间：今天 20:22\n猫：你回来啦\n  小猫等了好久\n我：抱抱\n那只准抱三分钟");

  assert.deepEqual(
    items.map(({ type, speaker, content, text }) => ({ type, speaker, content, text })),
    [
      { type: "time", speaker: undefined, content: undefined, text: "今天 20:22" },
      { type: "message", speaker: "cat", content: "你回来啦\n小猫等了好久", text: undefined },
      { type: "message", speaker: "owner", content: "抱抱", text: undefined },
      { type: "message", speaker: "cat", content: "那只准抱三分钟", text: undefined }
    ]
  );
});

test("serializes multiline messages without losing bubble boundaries", () => {
  const items = [
    { id: "1", type: "message", speaker: "cat", content: "第一行\n第二行" },
    { id: "2", type: "message", speaker: "owner", content: "收到" }
  ];

  const script = serializeStoryScript(items);
  assert.equal(script, "猫：第一行\n  第二行\n我：收到");
  assert.deepEqual(
    parseStoryScript(script).map(({ type, speaker, content }) => ({ type, speaker, content })),
    items.map(({ type, speaker, content }) => ({ type, speaker, content }))
  );
});
