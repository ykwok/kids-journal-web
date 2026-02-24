# CLAUDE.md

> 「小日记 Lite」— 轻量版儿童 AI 日记，纯前端单页应用。

## 项目概要

面向 3-10 岁儿童的 AI 日记网页应用。孩子通过对话和 AI 聊天，回顾一天经历，自动生成一篇成长日记。
这是一个**极简验证版本**：无后端、无数据库、无登录系统，所有数据存浏览器 localStorage。

## 技术栈

- **框架**：React 18 + TypeScript + Vite
- **样式**：TailwindCSS
- **状态管理**：Zustand（持久化到 localStorage）
- **路由**：React Router v6
- **AI**：火山方舟引擎（Volcengine Ark）— 前端直连 Chat Completions API
- **数据存储**：浏览器 localStorage（通过 Zustand persist 中间件）
- **部署**：暂无，本地 `npm run dev` 开发

## 项目结构

```
kid-diary-lite/
├── CLAUDE.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── .env.local                  # 本地环境变量（不进 git）
├── .env.example                # 环境变量模板
└── src/
    ├── main.tsx                # 入口
    ├── App.tsx                 # 路由配置
    ├── config/
    │   └── ark.ts              # 火山方舟 API 配置
    ├── pages/
    │   ├── Home.tsx            # 首页（儿童选择 + 今日入口 + 日记列表）
    │   ├── Setup.tsx           # 首次使用：创建儿童档案
    │   ├── Chat.tsx            # 对话页（核心交互）
    │   ├── DiaryPreview.tsx    # 日记生成预览
    │   └── DiaryDetail.tsx     # 日记详情（查看历史）
    ├── components/
    │   ├── ChatBubble.tsx      # 对话气泡（AI / 用户）
    │   ├── EmotionPicker.tsx   # 情绪选择面板
    │   ├── DiaryCard.tsx       # 日记卡片
    │   ├── ChildAvatar.tsx     # 儿童头像/选择器
    │   └── ParentGate.tsx      # 家长门禁（数学题）
    ├── services/
    │   └── ark.ts              # 火山方舟 API 调用封装
    ├── stores/
    │   ├── children.ts         # 儿童档案 store
    │   ├── conversations.ts    # 对话记录 store
    │   └── diaries.ts          # 日记 store
    ├── prompts/
    │   ├── chat-system.ts      # 对话引导 system prompt
    │   └── diary-gen.ts        # 日记生成 prompt
    ├── types/
    │   └── index.ts            # 所有类型定义
    └── utils/
        └── age.ts              # 根据生日计算年龄、年龄分段
```

## 常用命令

```bash
npm install                     # 安装依赖
npm run dev                     # 启动开发服务器，默认 http://localhost:5173
npm run build                   # 构建生产包 → dist/
npm run preview                 # 本地预览生产构建
```

## 环境变量

```bash
# .env.local（本地开发，不提交到 git）
VITE_ARK_API_KEY=               # 火山方舟 API Key
VITE_ARK_ENDPOINT_ID=           # 火山方舟模型端点 ID
VITE_ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3  # 方舟 API 地址
```

代码中通过 `import.meta.env.VITE_ARK_*` 访问。

> ⚠️ **已知安全折衷**：API Key 暴露在前端是本版本的有意取舍——这是个人验证用的轻量原型，不面向公网用户。后续正式版会迁移到后端代理模式。

## 编码规范

### TypeScript
- strict mode，不允许 `any`
- 所有类型集中定义在 `src/types/index.ts`

### 命名
- 文件名：`kebab-case`（如 `diary-card.tsx`）；页面组件用 `PascalCase`（如 `Home.tsx`）
- 组件名：`PascalCase`
- 变量/函数：`camelCase`
- Store：以资源名命名（如 `useChildrenStore`、`useDiariesStore`）

### 组件
- 函数组件 + Hooks，不用 class 组件
- 超过 120 行的组件考虑拆分
- Props 用 `interface` 定义，命名为 `{ComponentName}Props`

### 样式
- 全部用 TailwindCSS utility classes
- 需要复用的样式组合用 `@apply` 或抽成组件
- 色彩使用项目自定义的 Tailwind 主题色（见下方 UI 部分）

## 核心数据结构

```typescript
// src/types/index.ts

interface Child {
  id: string;                    // crypto.randomUUID()
  nickname: string;
  birthday: string;              // ISO date string
  avatar: string;                // emoji 或预设头像标识
  createdAt: string;
}

interface Conversation {
  id: string;
  childId: string;
  messages: Message[];
  status: 'active' | 'completed' | 'abandoned';
  moodLabel?: string;
  startedAt: string;
  endedAt?: string;
}

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  type: 'text' | 'emotion';     // emotion = 来自情绪面板
  createdAt: string;
}

interface Diary {
  id: string;
  childId: string;
  conversationId: string;
  date: string;                  // YYYY-MM-DD
  content: string;
  moodEmoji?: string;
  createdAt: string;
  isEdited: boolean;
}
```

## Zustand Store 设计

三个独立 store，各自 persist 到 localStorage：

```typescript
// children.ts — 管理儿童档案
useChildrenStore {
  children: Child[]
  activeChildId: string | null
  addChild(child) / removeChild(id) / setActiveChild(id)
}

// conversations.ts — 管理对话
useConversationsStore {
  conversations: Conversation[]
  startConversation(childId) → Conversation
  addMessage(conversationId, message)
  endConversation(conversationId)
}

// diaries.ts — 管理日记
useDiariesStore {
  diaries: Diary[]
  addDiary(diary) / updateDiary(id, partial) / deleteDiary(id)
  getDiariesByChild(childId) → Diary[]
}
```

localStorage key 约定：`kid-diary-children`、`kid-diary-conversations`、`kid-diary-diaries`。

## 火山方舟引擎调用

### 封装要求（src/services/ark.ts）

```typescript
// 流式对话 — 返回 AsyncGenerator
async function* chatStream(messages: ArkMessage[]): AsyncGenerator<string>

// 日记生成 — 返回完整文本
async function generateDiary(conversationHistory: string, age: number): Promise<string>
```

### 调用方式

直接用 `fetch` 调火山方舟 OpenAI 兼容接口，**不要安装额外 SDK**：

```typescript
const response = await fetch(`${BASE_URL}/chat/completions`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_KEY}`,
  },
  body: JSON.stringify({
    model: ENDPOINT_ID,
    messages,
    stream: true,
  }),
});
// 解析 SSE 流...
```

### Prompt 管理

- System prompt 和日记生成 prompt 放 `src/prompts/` 目录
- 导出为函数，接收参数（age、date、turn 等）返回完整 prompt 字符串
- 不要在组件或 service 中硬编码 prompt 文本

## 页面与路由

```
/               → Home          首次访问且无儿童档案时自动跳 /setup
/setup          → Setup         创建第一个儿童档案（昵称 + 生日 + 选头像 emoji）
/chat           → Chat          对话页（从 Home 点"开始今天的日记"进入）
/diary/preview  → DiaryPreview  日记生成中 → 生成完成展示（对话结束后自动跳转）
/diary/:id      → DiaryDetail   查看历史日记详情
```

路由极简，5 个页面搞定全部流程。

## 核心交互流程

```
用户打开首页
  ├── 无儿童档案 → 跳转 /setup → 创建完成 → 回首页
  └── 有儿童档案 → 展示当前儿童 + "开始今天的日记" 按钮 + 历史日记列表
         │
         ▼ 点击"开始今天的日记"
      创建 Conversation → 跳转 /chat
         │
         ▼ 对话进行中
      AI 发送开场白（第一条 assistant 消息）
      用户回复（文字输入 或 点选情绪表情）
      AI 流式回复（逐字显示）
      ... 重复 3-5 轮 ...
      AI 引导收尾 → 用户确认 → 对话结束
         │
         ▼ 自动跳转 /diary/preview
      调用火山方舟生成日记（非流式）
      显示 loading 动画 → 生成完成展示日记
      用户可以点"保存"或"重新生成"
         │
         ▼ 保存
      存入 diaries store → 跳回首页
```

## 对话规则（给 AI 的约束）

- AI 每次回复 **不超过 30 字**
- 每次 **只问一个问题**
- 对话 **最多 8 轮**（前端硬控：到第 6 轮开始引导收尾，第 8 轮强制结束）
- 轮次计数逻辑：一问一答算一轮（即一条 user + 一条 assistant）
- 如果用户连续发送空消息或无意义内容 3 次，AI 温柔结束对话

## UI 设计要求

### Tailwind 自定义主题色

```javascript
// tailwind.config.ts 中扩展
colors: {
  cream:    '#FFF8F0',   // 页面背景
  peach:    '#FFD4B2',   // 主强调色
  skyblue:  '#B8E4F0',   // 辅助色
  mint:     '#C5E8D0',   // 辅助色
  lavender: '#D4C5F0',   // 辅助色
  sunny:    '#FFF2CC',   // 辅助色
  warmgray: '#6B5E57',   // 文字色
}
```

### 设计原则
- 背景用 `cream`，卡片白底圆角阴影
- 大按钮（最小高度 48px），大字号（正文 16-18px，标题 24px+）
- 对话气泡：AI 用 `skyblue` 背景左对齐，用户用 `peach` 背景右对齐
- 情绪面板：6 个大号 emoji 按钮横排（😊😢😠😨🤩😌）
- 日记卡片：白底圆角，左侧日期色块，右侧内容摘要
- 动效：气泡出现时轻微 `animate-bounce-in`，日记生成时星星旋转 loading
- **不要用任何 UI 组件库**（不用 antd、MUI 等），全部 TailwindCSS 手写

## 重要约束

1. **不要创建任何后端代码** — 这是纯前端项目
2. **不要安装 `@volcengine/ark` SDK** — 用 fetch 直连 OpenAI 兼容接口即可
3. **不要引入 UI 组件库** — TailwindCSS 手写所有样式
4. **不要搞复杂的状态管理** — 三个 Zustand store 足够
5. **不要过度设计** — 5 个页面、3 个 store、1 个 API service，保持简单
6. **localStorage 有 5MB 上限** — 对话消息只保留最近 50 条 conversation，旧的自动清理
7. **所有 prompt 集中管理** — 放 `src/prompts/`，不要散落在组件中

## 开发顺序

1. Vite + React + TailwindCSS 项目初始化，跑通 hello world
2. 类型定义（`src/types/index.ts`）
3. 三个 Zustand store（带 localStorage 持久化）
4. Setup 页面 → 创建儿童档案
5. Home 首页 → 展示儿童 + 日记列表（先用 mock 数据）
6. 火山方舟 API 封装（`src/services/ark.ts`）— 先写好 mock 模式
7. Chat 对话页 → 完整对话流程（先 mock，再接真实 API）
8. DiaryPreview 日记生成页
9. DiaryDetail 日记详情页
10. 整体 UI 打磨和动效