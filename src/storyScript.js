const CAT_ALIASES = ["猫", "小猫", "cat"];
const OWNER_ALIASES = ["我", "主人", "owner"];
const TIME_ALIASES = ["时间", "time"];

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function matchesAlias(value, aliases, customName) {
  const normalized = value.trim().toLowerCase();
  return [...aliases, customName].filter(Boolean).some((alias) => alias.toLowerCase() === normalized);
}

function reuseId(previousItems, index, type) {
  return previousItems[index]?.type === type ? previousItems[index].id : createId();
}

export function parseStoryScript(script, previousItems = [], names = {}) {
  const items = [];
  let lastSpeaker = "owner";

  for (const rawLine of script.replaceAll("\r\n", "\n").split("\n")) {
    if (/^(?: {2,}|\t)/.test(rawLine) && items.at(-1)?.type === "message") {
      items.at(-1).content += `\n${rawLine.trimStart()}`;
      continue;
    }

    const line = rawLine.trim();
    if (!line) continue;

    const separatorIndex = line.search(/[：:]/);
    const prefix = separatorIndex >= 0 ? line.slice(0, separatorIndex).trim() : "";
    const body = separatorIndex >= 0 ? line.slice(separatorIndex + 1).trimStart() : line;
    let type = "message";
    let speaker;
    let content = line;

    if (matchesAlias(prefix, TIME_ALIASES)) {
      type = "time";
    } else if (matchesAlias(prefix, CAT_ALIASES, names.catName)) {
      speaker = "cat";
      content = body;
    } else if (matchesAlias(prefix, OWNER_ALIASES, names.ownerName)) {
      speaker = "owner";
      content = body;
    } else {
      speaker = lastSpeaker === "cat" ? "owner" : "cat";
    }

    if (type === "time") {
      items.push({ id: reuseId(previousItems, items.length, "time"), type, text: body });
      continue;
    }

    items.push({ id: reuseId(previousItems, items.length, "message"), type, speaker, content });
    lastSpeaker = speaker;
  }

  return items;
}

export function serializeStoryScript(items) {
  return items
    .map((item) => {
      if (item.type === "time") return `时间：${item.text || ""}`;

      const prefix = item.speaker === "owner" ? "我" : "猫";
      const [firstLine = "", ...continuationLines] = String(item.content || "").split("\n");
      return [`${prefix}：${firstLine}`, ...continuationLines.map((line) => `  ${line}`)].join("\n");
    })
    .join("\n");
}

export function applyTone(text, tone) {
  const source = text.trim() || "你怎么才回来";
  if (tone === "撒娇") return `${source}嘛～ 小猫等得爪爪都困了。`;
  if (tone === "傲娇") return `${source}。哼，我才没有在门口等你，只是地板刚好在那里。`;
  if (tone === "装无辜") return `${source}？小猫不知道哦，小猫只是路过。`;
  return source
    .replaceAll("你", "泥")
    .replaceAll("是", "系")
    .replaceAll("了", "惹")
    .replaceAll("吗", "嘛")
    .replaceAll("不", "卜");
}
