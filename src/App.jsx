import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Cat, Download, FileDown, FileUp, ImageDown, Plus, Trash2, UserRound } from "lucide-react";
import { toPng } from "html-to-image";

const STORAGE_KEY = "cat-chat-editor-draft-v1";

const starterMessages = [
  { id: crypto.randomUUID(), type: "time", text: "今天 20:22" },
  { id: crypto.randomUUID(), type: "message", speaker: "cat", content: "你回来啦。\n小咪没有很想你，只是路过门口八次。" },
  { id: crypto.randomUUID(), type: "message", speaker: "owner", content: "那我抱一下？" },
  { id: crypto.randomUUID(), type: "message", speaker: "cat", content: "只准抱三分钟。四分钟也行。" }
];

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
    return raw ? { ...defaultDraft, ...JSON.parse(raw) } : defaultDraft;
  } catch {
    return defaultDraft;
  }
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function AvatarUpload({ label, icon: Icon, value, onChange }) {
  const inputRef = useRef(null);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-stone-100 text-stone-500 ring-1 ring-stone-200"
        title={`上传${label}`}
      >
        {value ? <img src={value} alt={label} className="h-full w-full object-cover" /> : <Icon size={24} />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-stone-900">{label}</div>
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-1 text-sm text-emerald-700 hover:text-emerald-800">
          上传头像
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

function applyTone(text, tone) {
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

function MessageEditor({ item, index, total, onChange, onDelete, onMove }) {
  const isTime = item.type === "time";

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-3">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          value={item.type}
          onChange={(event) => onChange({ ...item, type: event.target.value, speaker: item.speaker || "cat", content: item.content || "", text: item.text || "刚刚" })}
          className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm"
        >
          <option value="message">消息</option>
          <option value="time">时间条</option>
        </select>
        {!isTime && (
          <select
            value={item.speaker}
            onChange={(event) => onChange({ ...item, speaker: event.target.value })}
            className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm"
          >
            <option value="cat">小猫</option>
            <option value="owner">主人</option>
          </select>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} className="grid h-9 w-9 place-items-center rounded-md border border-stone-200 text-stone-600 disabled:opacity-30" title="上移">
            <ArrowUp size={16} />
          </button>
          <button type="button" onClick={() => onMove(index, 1)} disabled={index === total - 1} className="grid h-9 w-9 place-items-center rounded-md border border-stone-200 text-stone-600 disabled:opacity-30" title="下移">
            <ArrowDown size={16} />
          </button>
          <button type="button" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50" title="删除">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {isTime ? (
        <input
          value={item.text}
          onChange={(event) => onChange({ ...item, text: event.target.value })}
          className="h-10 w-full rounded-md border border-stone-300 px-3 text-sm outline-none focus:border-emerald-500"
          placeholder="例如：今天 20:22"
        />
      ) : (
        <>
          <textarea
            value={item.content}
            onChange={(event) => onChange({ ...item, content: event.target.value })}
            className="min-h-24 w-full resize-y rounded-md border border-stone-300 px-3 py-2 text-sm leading-6 outline-none focus:border-emerald-500"
            placeholder="输入聊天内容，支持 emoji、换行和故意错别字"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {["撒娇", "傲娇", "装无辜", "小猫错别字"].map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => onChange({ ...item, content: applyTone(item.content, tone) })}
                className="rounded-md bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200"
              >
                {tone}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ChatPreview({ draft, previewRef }) {
  return (
    <div ref={previewRef} className="mx-auto w-full max-w-[420px] overflow-hidden bg-[#ededed] shadow-phone">
      <div className="flex h-14 items-center justify-center border-b border-[#d8d8d8] bg-[#f7f7f7] px-12 text-[17px] font-semibold text-[#111]">
        <span className="truncate">{draft.chatName || draft.catName || "小咪"}</span>
      </div>
      <div className="wechat-scrollbar min-h-[620px] space-y-4 overflow-visible px-3 py-4">
        {draft.messages.map((item) => {
          if (item.type === "time") {
            return (
              <div key={item.id} className="flex justify-center">
                <span className="rounded bg-[#d1d1d1] px-2 py-1 text-xs text-white">{item.text || "刚刚"}</span>
              </div>
            );
          }

          const isOwner = item.speaker === "owner";
          const avatar = isOwner ? draft.ownerAvatar : draft.catAvatar;
          const name = isOwner ? draft.ownerName : draft.catName;
          return (
            <div key={item.id} className={`flex items-start gap-2 ${isOwner ? "justify-end" : "justify-start"}`}>
              {!isOwner && <PreviewAvatar src={avatar} label={name} fallback={<Cat size={22} />} />}
              <div className={`relative max-w-[72%] whitespace-pre-wrap break-words rounded-md px-3 py-2 text-[15px] leading-6 text-[#111] ${isOwner ? "bubble-tail-right bg-[#95ec69]" : "bubble-tail-left bg-white"}`}>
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

function PreviewAvatar({ src, label, fallback }) {
  return (
    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-stone-500 ring-1 ring-black/5">
      {src ? <img src={src} alt={label} className="h-full w-full object-cover" /> : fallback}
    </div>
  );
}

export default function App() {
  const [draft, setDraft] = useState(readDraft);
  const [status, setStatus] = useState("草稿已自动保存");
  const previewRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setStatus("草稿已自动保存");
  }, [draft]);

  const messageCount = useMemo(() => draft.messages.filter((item) => item.type === "message").length, [draft.messages]);

  const updateMessage = (id, nextItem) => {
    setDraft((current) => ({
      ...current,
      messages: current.messages.map((item) => (item.id === id ? nextItem : item))
    }));
  };

  const addMessage = (type = "message") => {
    setDraft((current) => ({
      ...current,
      messages: [
        ...current.messages,
        type === "time"
          ? { id: crypto.randomUUID(), type: "time", text: "刚刚" }
          : { id: crypto.randomUUID(), type: "message", speaker: "cat", content: "" }
      ]
    }));
  };

  const moveMessage = (index, direction) => {
    setDraft((current) => {
      const next = [...current.messages];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return current;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...current, messages: next };
    });
  };

  const deleteMessage = (id) => {
    setDraft((current) => ({ ...current, messages: current.messages.filter((item) => item.id !== id) }));
  };

  const exportPng = async () => {
    if (!previewRef.current) return;
    setStatus("正在生成 PNG...");
    const dataUrl = await toPng(previewRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#ededed"
    });
    const link = document.createElement("a");
    link.download = `${draft.chatName || "cat-chat"}.png`;
    link.href = dataUrl;
    link.click();
    setStatus("PNG 已导出");
  };

  const exportJson = () => {
    downloadFile(`${draft.chatName || "cat-chat"}.json`, JSON.stringify(draft, null, 2), "application/json;charset=utf-8");
    setStatus("JSON 已导出");
  };

  const importJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        setDraft({
          ...defaultDraft,
          ...imported,
          messages: Array.isArray(imported.messages) ? imported.messages : defaultDraft.messages
        });
        setStatus("JSON 已导入");
      } catch {
        setStatus("导入失败：JSON 格式不正确");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <main className="min-h-screen bg-[#f4f1ea] px-4 py-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(360px,520px)_1fr]">
        <section className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold tracking-normal text-stone-950">小猫文学聊天编辑器</h1>
            <p className="mt-1 text-sm text-stone-600">编辑剧本，实时生成微信风格长图预览。</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block rounded-lg border border-stone-200 bg-white p-3">
              <span className="text-sm font-medium text-stone-700">聊天对象名称</span>
              <input value={draft.chatName} onChange={(event) => setDraft({ ...draft, chatName: event.target.value })} className="mt-2 h-10 w-full rounded-md border border-stone-300 px-3 outline-none focus:border-emerald-500" />
            </label>
            <label className="block rounded-lg border border-stone-200 bg-white p-3">
              <span className="text-sm font-medium text-stone-700">主人名称</span>
              <input value={draft.ownerName} onChange={(event) => setDraft({ ...draft, ownerName: event.target.value })} className="mt-2 h-10 w-full rounded-md border border-stone-300 px-3 outline-none focus:border-emerald-500" />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <AvatarUpload label="小猫头像" icon={Cat} value={draft.catAvatar} onChange={(catAvatar) => setDraft({ ...draft, catAvatar })} />
            <AvatarUpload label="主人头像" icon={UserRound} value={draft.ownerAvatar} onChange={(ownerAvatar) => setDraft({ ...draft, ownerAvatar })} />
          </div>

          <div className="rounded-lg border border-stone-200 bg-white p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => addMessage("message")} className="inline-flex h-10 items-center gap-2 rounded-md bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800">
                <Plus size={16} />
                新增消息
              </button>
              <button type="button" onClick={() => addMessage("time")} className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50">
                <Plus size={16} />
                时间条
              </button>
              <button type="button" onClick={exportPng} className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50">
                <ImageDown size={16} />
                导出 PNG
              </button>
              <button type="button" onClick={exportJson} className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50">
                <FileDown size={16} />
                JSON
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50">
                <FileUp size={16} />
                导入
              </button>
              <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
            </div>
            <div className="mt-2 text-xs text-stone-500">{status} · {messageCount} 条消息</div>
          </div>

          <div className="space-y-3">
            {draft.messages.map((item, index) => (
              <MessageEditor
                key={item.id}
                item={item}
                index={index}
                total={draft.messages.length}
                onChange={(nextItem) => updateMessage(item.id, nextItem)}
                onDelete={() => deleteMessage(item.id)}
                onMove={moveMessage}
              />
            ))}
          </div>
        </section>

        <section className="lg:sticky lg:top-6 lg:self-start">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-normal text-stone-500">实时预览</h2>
            <button type="button" onClick={exportPng} className="inline-flex h-9 items-center gap-2 rounded-md bg-stone-900 px-3 text-sm font-semibold text-white hover:bg-stone-800">
              <Download size={15} />
              导出长图
            </button>
          </div>
          <ChatPreview draft={draft} previewRef={previewRef} />
        </section>
      </div>
    </main>
  );
}
