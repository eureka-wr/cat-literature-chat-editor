import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Cat,
  ChevronLeft,
  Clock3,
  Download,
  FileDown,
  FileUp,
  ImageDown,
  MoreHorizontal,
  Plus,
  Trash2,
  UserRound,
  WandSparkles
} from "lucide-react";
import { toBlob } from "html-to-image";
import { applyTone, parseStoryScript, serializeStoryScript } from "./storyScript";

const STORAGE_KEY = "cat-chat-editor-draft-v1";

const starterMessages = parseStoryScript(`时间：今天 20:22
猫：你回来啦。
  小咪没有很想你，只是路过门口八次。
我：那我抱一下？
猫：只准抱三分钟。
我：好。
猫：四分钟也行。`);

const defaultDraft = {
  chatName: "小咪",
  ownerName: "我",
  catName: "小咪",
  ownerAvatar: "",
  catAvatar: "",
  messages: starterMessages
};

function readDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDraft;
    const saved = JSON.parse(raw);
    return {
      ...defaultDraft,
      ...saved,
      messages: Array.isArray(saved.messages) ? saved.messages : defaultDraft.messages
    };
  } catch {
    return defaultDraft;
  }
}

function safeFilename(value) {
  return (value || "cat-chat").replace(/[\\/:*?"<>|]/g, "-");
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadFile(filename, content, type) {
  downloadBlob(filename, new Blob([content], { type }));
}

function AvatarUpload({ label, icon: Icon, value, onChange }) {
  const inputRef = useRef(null);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-stone-200 py-3 last:border-b-0 sm:border-b-0 sm:py-0">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-stone-100 text-stone-500 ring-1 ring-stone-200"
        title={`上传${label}`}
      >
        {value ? <img src={value} alt={label} className="h-full w-full object-cover" /> : <Icon size={22} />}
      </button>
      <div className="min-w-0">
        <div className="text-xs text-stone-500">{label}</div>
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-0.5 text-sm font-medium text-stone-900 hover:text-emerald-700">
          更换头像
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

function MessageEditor({ item, index, total, onChange, onDelete, onMove }) {
  const isTime = item.type === "time";

  return (
    <div className="border-b border-stone-200 py-4 last:border-b-0">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="w-7 text-xs tabular-nums text-stone-400">{String(index + 1).padStart(2, "0")}</span>
        <select
          value={item.type}
          onChange={(event) => onChange({ ...item, type: event.target.value, speaker: item.speaker || "cat", content: item.content || "", text: item.text || "刚刚" })}
          className="h-8 rounded-md border border-stone-300 bg-white px-2 text-xs"
        >
          <option value="message">消息</option>
          <option value="time">时间</option>
        </select>
        {!isTime && (
          <select value={item.speaker} onChange={(event) => onChange({ ...item, speaker: event.target.value })} className="h-8 rounded-md border border-stone-300 bg-white px-2 text-xs">
            <option value="cat">小猫</option>
            <option value="owner">主人</option>
          </select>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} className="icon-button" title="上移">
            <ArrowUp size={15} />
          </button>
          <button type="button" onClick={() => onMove(index, 1)} disabled={index === total - 1} className="icon-button" title="下移">
            <ArrowDown size={15} />
          </button>
          <button type="button" onClick={onDelete} className="icon-button text-rose-600 hover:border-rose-200 hover:bg-rose-50" title="删除">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {isTime ? (
        <input value={item.text} onChange={(event) => onChange({ ...item, text: event.target.value })} className="field ml-9 w-[calc(100%-2.25rem)]" placeholder="今天 20:22" />
      ) : (
        <>
          <textarea value={item.content} onChange={(event) => onChange({ ...item, content: event.target.value })} className="field ml-9 min-h-20 w-[calc(100%-2.25rem)] resize-y py-2 leading-6" />
          <div className="ml-9 mt-2 flex flex-wrap gap-1.5">
            {["撒娇", "傲娇", "装无辜", "小猫错别字"].map((tone) => (
              <button key={tone} type="button" onClick={() => onChange({ ...item, content: applyTone(item.content, tone) })} className="tone-button">
                {tone}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function PreviewAvatar({ src, label, fallback }) {
  return (
    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-stone-500 ring-1 ring-black/5">
      {src ? <img src={src} alt={label} className="h-full w-full object-cover" /> : fallback}
    </div>
  );
}

function ChatCanvas({ draft, canvasRef }) {
  return (
    <div ref={canvasRef} className="chat-canvas w-full bg-[#ededed]">
      <div className="relative flex h-14 items-center justify-center border-b border-[#d8d8d8] bg-[#f7f7f7] px-14 text-[17px] font-semibold text-[#111]">
        <ChevronLeft size={25} strokeWidth={2} className="absolute left-4" />
        <span className="truncate">{draft.chatName || draft.catName || "小咪"}</span>
        <MoreHorizontal size={25} className="absolute right-4" />
      </div>
      <div className="min-h-[704px] space-y-4 px-3 py-4 pb-8">
        {draft.messages.map((item) => {
          if (item.type === "time") {
            return (
              <div key={item.id} className="flex justify-center py-1">
                <span className="rounded bg-[#d1d1d1] px-2 py-1 text-xs text-white">{item.text || "刚刚"}</span>
              </div>
            );
          }

          const isOwner = item.speaker === "owner";
          const avatar = isOwner ? draft.ownerAvatar : draft.catAvatar;
          const name = isOwner ? draft.ownerName : draft.catName;
          return (
            <div key={item.id} className={`flex w-full items-start gap-2 ${isOwner ? "justify-end" : "justify-start"}`}>
              {!isOwner && <PreviewAvatar src={avatar} label={name} fallback={<Cat size={22} />} />}
              <div className={`relative min-w-0 max-w-[calc(100%-100px)] whitespace-pre-wrap break-words rounded-md px-3 py-2 text-[15px] leading-6 text-[#111] ${isOwner ? "bubble-tail-right bg-[#95ec69]" : "bubble-tail-left bg-white"}`}>
                {item.content || " "}
              </div>
              {isOwner && <PreviewAvatar src={avatar} label={name} fallback={<UserRound size={22} />} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

async function waitForExportAssets(node) {
  await document.fonts?.ready;
  await Promise.all(
    [...node.querySelectorAll("img")].map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    })
  );
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

export default function App() {
  const initialDraft = useRef(null);
  if (!initialDraft.current) initialDraft.current = readDraft();

  const [draft, setDraft] = useState(initialDraft.current);
  const [scriptText, setScriptText] = useState(() => serializeStoryScript(initialDraft.current.messages));
  const [status, setStatus] = useState("草稿已保存");
  const [exportHeight, setExportHeight] = useState(760);
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = useRef(null);
  const scriptRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        setStatus("草稿已保存");
      } catch {
        setStatus("草稿保存失败，请导出 JSON 备份");
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    if (!exportRef.current) return undefined;
    const updateHeight = () => setExportHeight(Math.ceil(exportRef.current.scrollHeight));
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(exportRef.current);
    return () => observer.disconnect();
  }, []);

  const messageCount = useMemo(() => draft.messages.filter((item) => item.type === "message").length, [draft.messages]);
  const characterCount = useMemo(() => draft.messages.reduce((total, item) => total + (item.content?.length || 0), 0), [draft.messages]);
  const screenCount = Math.max(1, Math.ceil(exportHeight / 760));

  const commitMessages = (messages) => {
    setDraft((current) => ({ ...current, messages }));
    setScriptText(serializeStoryScript(messages));
  };

  const handleScriptChange = (nextScript) => {
    setScriptText(nextScript);
    setDraft((current) => ({
      ...current,
      messages: parseStoryScript(nextScript, current.messages, { catName: current.catName, ownerName: current.ownerName })
    }));
  };

  const updateMessage = (id, nextItem) => commitMessages(draft.messages.map((item) => (item.id === id ? nextItem : item)));

  const addMessage = (type = "message") => {
    const next = type === "time"
      ? { id: crypto.randomUUID(), type: "time", text: "刚刚" }
      : { id: crypto.randomUUID(), type: "message", speaker: draft.messages.at(-1)?.speaker === "cat" ? "owner" : "cat", content: "" };
    commitMessages([...draft.messages, next]);
  };

  const moveMessage = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draft.messages.length) return;
    const next = [...draft.messages];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    commitMessages(next);
  };

  const insertScriptLine = (prefix) => {
    const textarea = scriptRef.current;
    const start = textarea?.selectionStart ?? scriptText.length;
    const end = textarea?.selectionEnd ?? start;
    const needsNewline = start > 0 && scriptText[start - 1] !== "\n";
    const insertion = `${needsNewline ? "\n" : ""}${prefix}：`;
    const next = scriptText.slice(0, start) + insertion + scriptText.slice(end);
    const cursor = start + insertion.length;
    handleScriptChange(next);
    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(cursor, cursor);
    });
  };

  const applyToneAtCursor = (tone) => {
    const textarea = scriptRef.current;
    if (!textarea) return;
    let start = textarea.selectionStart;
    let end = textarea.selectionEnd;
    let replacement;

    if (start !== end) {
      replacement = applyTone(scriptText.slice(start, end), tone);
    } else {
      start = scriptText.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
      const nextBreak = scriptText.indexOf("\n", end);
      end = nextBreak === -1 ? scriptText.length : nextBreak;
      const line = scriptText.slice(start, end);
      const match = line.match(/^(\s*(?:猫|小猫|cat|我|主人|owner)[：:]\s*)(.*)$/i);
      replacement = match ? `${match[1]}${applyTone(match[2], tone)}` : applyTone(line, tone);
    }

    const next = scriptText.slice(0, start) + replacement + scriptText.slice(end);
    handleScriptChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start, start + replacement.length);
    });
  };

  const exportPng = async () => {
    if (!exportRef.current || isExporting) return;
    setIsExporting(true);
    setStatus("正在生成完整长图...");

    try {
      await waitForExportAssets(exportRef.current);
      const width = 430;
      const height = Math.ceil(exportRef.current.scrollHeight);
      const pixelRatio = Math.max(0.5, Math.min(2, 7000 / height));
      const blob = await toBlob(exportRef.current, {
        cacheBust: true,
        width,
        height,
        pixelRatio,
        backgroundColor: "#ededed",
        style: {
          width: `${width}px`,
          height: `${height}px`,
          maxHeight: "none",
          overflow: "visible",
          transform: "none"
        }
      });
      if (!blob) throw new Error("PNG blob was empty");
      downloadBlob(`${safeFilename(draft.chatName)}-完整长图.png`, blob);
      setStatus(`长图已导出 · ${width} × ${height}px`);
    } catch (error) {
      console.error(error);
      setStatus("导出失败，请刷新页面后重试");
    } finally {
      setIsExporting(false);
    }
  };

  const exportJson = () => {
    downloadFile(`${safeFilename(draft.chatName)}.json`, JSON.stringify(draft, null, 2), "application/json;charset=utf-8");
    setStatus("JSON 已导出");
  };

  const importJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        const messages = Array.isArray(imported.messages) ? imported.messages : defaultDraft.messages;
        setDraft({ ...defaultDraft, ...imported, messages });
        setScriptText(serializeStoryScript(messages));
        setStatus("JSON 已导入");
      } catch {
        setStatus("导入失败：JSON 格式不正确");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <main className="min-h-screen bg-[#f5f6f7] text-stone-950">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center gap-3 px-4 py-3 lg:px-8">
          <div className="mr-auto">
            <h1 className="text-xl font-bold tracking-normal">小猫文学编辑器</h1>
            <div className="mt-0.5 text-xs text-stone-500">{status}</div>
          </div>
          <button type="button" onClick={exportJson} className="secondary-button"><FileDown size={16} />剧本</button>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="secondary-button"><FileUp size={16} />导入</button>
          <button type="button" onClick={exportPng} disabled={isExporting} className="primary-button"><ImageDown size={17} />{isExporting ? "生成中" : "导出完整长图"}</button>
          <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-5 lg:grid-cols-[minmax(420px,560px)_minmax(430px,1fr)] lg:px-8">
        <section className="min-w-0">
          <div className="mb-4 grid gap-x-5 border-y border-stone-200 bg-white px-4 py-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
            <label className="block py-2 sm:py-0">
              <span className="text-xs text-stone-500">聊天名称</span>
              <input value={draft.chatName} onChange={(event) => setDraft({ ...draft, chatName: event.target.value })} className="field mt-1" />
            </label>
            <label className="block border-b border-stone-200 py-2 sm:border-b-0 sm:py-0">
              <span className="text-xs text-stone-500">主人名称</span>
              <input value={draft.ownerName} onChange={(event) => setDraft({ ...draft, ownerName: event.target.value })} className="field mt-1" />
            </label>
            <AvatarUpload label="小猫" icon={Cat} value={draft.catAvatar} onChange={(catAvatar) => setDraft({ ...draft, catAvatar })} />
            <AvatarUpload label="主人" icon={UserRound} value={draft.ownerAvatar} onChange={(ownerAvatar) => setDraft({ ...draft, ownerAvatar })} />
          </div>

          <div className="border border-stone-200 bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 px-3 py-2.5">
              <span className="mr-auto text-sm font-semibold">故事剧本</span>
              <button type="button" onClick={() => insertScriptLine("猫")} className="toolbar-button"><Cat size={15} />小猫</button>
              <button type="button" onClick={() => insertScriptLine("我")} className="toolbar-button"><UserRound size={15} />主人</button>
              <button type="button" onClick={() => insertScriptLine("时间")} className="toolbar-button"><Clock3 size={15} />时间</button>
            </div>
            <textarea
              ref={scriptRef}
              value={scriptText}
              onChange={(event) => handleScriptChange(event.target.value)}
              className="script-editor"
              spellCheck="false"
              placeholder={`时间：今天 20:22\n猫：你终于回来啦\n我：今天有点晚\n猫：小猫才没有等你`}
            />
            <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-200 px-3 py-2.5">
              <WandSparkles size={15} className="mr-1 text-stone-500" />
              {["撒娇", "傲娇", "装无辜", "小猫错别字"].map((tone) => (
                <button key={tone} type="button" onClick={() => applyToneAtCursor(tone)} className="tone-button">{tone}</button>
              ))}
              <span className="ml-auto text-xs tabular-nums text-stone-500">{messageCount} 条 · {characterCount} 字 · 约 {screenCount} 屏</span>
            </div>
          </div>

          <details className="mt-4 border-y border-stone-200 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-stone-800">精细调整</summary>
            <div className="border-t border-stone-200 px-4">
              <div className="flex gap-2 border-b border-stone-200 py-3">
                <button type="button" onClick={() => addMessage("message")} className="secondary-button"><Plus size={15} />消息</button>
                <button type="button" onClick={() => addMessage("time")} className="secondary-button"><Clock3 size={15} />时间</button>
              </div>
              {draft.messages.map((item, index) => (
                <MessageEditor
                  key={item.id}
                  item={item}
                  index={index}
                  total={draft.messages.length}
                  onChange={(nextItem) => updateMessage(item.id, nextItem)}
                  onDelete={() => commitMessages(draft.messages.filter((message) => message.id !== item.id))}
                  onMove={moveMessage}
                />
              ))}
            </div>
          </details>
        </section>

        <section className="min-w-0 lg:sticky lg:top-5 lg:self-start">
          <div className="mx-auto mb-3 flex max-w-[430px] items-center gap-3">
            <div className="mr-auto">
              <h2 className="text-sm font-semibold">长图预览</h2>
              <div className="mt-0.5 text-xs tabular-nums text-stone-500">430 × {exportHeight}px · 约 {screenCount} 屏</div>
            </div>
            <button type="button" onClick={exportPng} disabled={isExporting} className="primary-button"><Download size={16} />{isExporting ? "生成中" : "导出"}</button>
          </div>
          <div className="preview-viewport mx-auto w-full max-w-[430px] overflow-y-auto shadow-phone">
            <ChatCanvas draft={draft} />
          </div>
        </section>
      </div>

      <div className="export-stage" aria-hidden="true">
        <ChatCanvas draft={draft} canvasRef={exportRef} />
      </div>
    </main>
  );
}
