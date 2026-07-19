# 小猫文学聊天编辑器

一个纯前端 MVP：上传主人和小猫头像，编辑聊天剧本，实时生成微信风格聊天预览，并导出 PNG 长图或 JSON 剧本。

## 功能

- 主人头像、小猫头像上传，圆形显示在聊天气泡旁
- 对话编辑：speaker 选择、内容编辑、新增、删除、上移、下移
- 时间分隔条
- 微信风格预览：小猫左侧白色气泡，主人右侧绿色气泡，浅灰背景
- localStorage 自动保存草稿
- 导出当前预览为 PNG
- 导出 JSON 剧本文件，导入 JSON 恢复草稿
- 小猫文学快捷语气：撒娇、傲娇、装无辜、小猫错别字

## 本地运行

```bash
pnpm install
pnpm run dev
```

也可以使用 npm：

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址，通常是 `http://localhost:5173`。

## 项目结构

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── src
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## 数据说明

所有数据都存在浏览器前端状态中，并自动同步到 `localStorage` 的 `cat-chat-editor-draft-v1`。导出的 JSON 文件包含：

- 聊天对象名称
- 主人名称、小猫名称
- 两个头像的 base64 数据
- 消息列表与时间分隔条

当前版本无后端、无登录、无云同步。
