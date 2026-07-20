# 小猫文学聊天编辑器

一个纯前端 MVP：在连续文本框里写聊天剧本，实时生成微信风格预览，并导出包含整个故事的 PNG 长图或 JSON 剧本。

## 功能

- 主人头像、小猫头像上传，圆形显示在聊天气泡旁
- 快速写作：每行一条对话，支持 `猫：`、`我：`、`时间：` 前缀
- 无前缀文本自动在小猫和主人之间交替
- 多行气泡：后续行缩进两个空格
- 精细编辑：speaker 选择、内容编辑、新增、删除、上移、下移
- 时间分隔条
- 微信风格预览：小猫左侧白色气泡，主人右侧绿色气泡，浅灰背景
- localStorage 自动保存草稿
- 使用独立的完整故事画布导出 PNG，不受右侧预览滚动区域影响
- 根据故事高度动态调整输出倍率，适合约 4 至 5 屏的长故事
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

运行检查：

```bash
pnpm test
pnpm run build
```

## 剧本格式

```text
时间：今天 20:22
猫：你终于回来啦
  小猫等了好久
我：今天有点晚
猫：我才没有等你
```

每个非空行会生成一条消息。没有写前缀的行会自动交替说话人；行首缩进两个空格时，会作为上一条消息的换行内容。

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
    ├── storyScript.js
    ├── storyScript.test.js
    └── styles.css
```

## 数据说明

所有数据都存在浏览器前端状态中，并自动同步到 `localStorage` 的 `cat-chat-editor-draft-v1`。导出的 JSON 文件包含：

- 聊天对象名称
- 主人名称、小猫名称
- 两个头像的 base64 数据
- 消息列表与时间分隔条

当前版本无后端、无登录、无云同步。
