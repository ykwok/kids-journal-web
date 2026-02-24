# 小日记 Lite

> 轻量版儿童 AI 日记，纯前端单页应用

面向 3-10 岁儿童的 AI 日记网页应用。孩子通过对话和 AI 聊天，回顾一天经历，自动生成一篇成长日记。

这是一个极简验证版本：无后端、无数据库、无登录系统，所有数据存浏览器 localStorage。

## 功能特点

- 🤖 **AI 对话引导** - 通过友好的对话引导孩子回顾一天
- 📝 **自动生成日记** - 基于对话内容自动生成日记
- 😊 **情绪记录** - 记录当天的心情
- ⭐ **积分系统** - 鼓励孩子坚持写日记
- 📤 **分享功能** - 支持 Web Share API 和剪贴板复制
- 🔊 **语音朗读** - 支持语音朗读日记内容
- 💾 **本地存储** - 所有数据存储在浏览器 localStorage

## 技术栈

- **框架**: React 18 + TypeScript + Vite
- **样式**: TailwindCSS
- **状态管理**: Zustand（持久化到 localStorage）
- **路由**: React Router v6
- **AI**: 火山方舟引擎（Volcengine Ark）
- **数据存储**: 浏览器 localStorage

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local` 并填入你的配置：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入火山方舟 API 信息：

```env
VITE_ARK_API_KEY=你的火山方舟API Key
VITE_ARK_ENDPOINT_ID=你的模型端点ID
VITE_ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 即可开始使用。

### 4. 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist/` 目录。

## 项目结构

```
kid-diary-lite/
├── src/
│   ├── components/          # 组件
│   │   ├── ChatBubble.tsx   # 对话气泡
│   │   ├── DiaryCard.tsx    # 日记卡片
│   │   ├── EmotionPicker.tsx # 情绪选择器
│   │   ├── ShareModal.tsx   # 分享弹窗
│   │   ├── PointsModal.tsx  # 积分弹窗
│   │   └── ...
│   ├── pages/               # 页面
│   │   ├── Home.tsx         # 首页
│   │   ├── Setup.tsx        # 首次设置
│   │   ├── Chat.tsx         # 对话页
│   │   ├── DiaryPreview.tsx # 日记预览
│   │   └── DiaryDetail.tsx  # 日记详情
│   ├── stores/              # Zustand 状态管理
│   │   ├── children.ts      # 儿童档案
│   │   ├── conversations.ts # 对话记录
│   │   ├── diaries.ts       # 日记
│   │   └── points.ts        # 积分
│   ├── services/            # API 服务
│   │   └── ark.ts           # 火山方舟 API
│   ├── hooks/               # 自定义 Hooks
│   │   ├── useShare.ts      # 分享功能
│   │   └── useSpeech.ts     # 语音功能
│   ├── prompts/             # AI Prompt
│   ├── types/               # TypeScript 类型定义
│   └── utils/               # 工具函数
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
└── .env.local               # 环境变量（不提交）
```

## 核心流程

```
用户打开首页
  ├── 无儿童档案 → 跳转 /setup → 创建完成 → 回首页
  └── 有儿童档案 → 展示当前儿童 + "开始今天的日记" 按钮 + 历史日记列表
         │
         ▼ 点击"开始今天的日记"
      创建 Conversation → 跳转 /chat
         │
         ▼ 对话进行中
      AI 发送开场白
      用户回复（文字输入 或 点选情绪表情）
      AI 流式回复
      ... 重复 3-5 轮 ...
         │
         ▼ 对话结束
      自动跳转 /diary/preview
      调用火山方舟生成日记
         │
         ▼ 保存
      存入 diaries store → 获得积分 → 跳回首页
```

## 积分规则

- ✅ 单日完成日记：**+10 积分**
- ✅ 连续 3 天及以上：**额外 +5 积分**
- 每天只能获得一次积分

## 分享功能

支持两种分享方式：
1. **Web Share API** - 调用系统原生分享菜单（手机端体验最佳）
2. **复制到剪贴板** - 降级方案，复制格式化的分享文本

分享内容格式：
```
📖 {儿童昵称}的日记 - {日期}

{日记内容}

—— 来自「小日记 Lite」
```

## 开发说明

### AI 对话规则

- AI 每次回复不超过 30 字
- 每次只问一个问题
- 对话最多 8 轮
- 到第 6 轮开始引导收尾，第 8 轮强制结束

### 数据存储

三个独立的 Zustand store，各自 persist 到 localStorage：
- `kid-diary-children` - 儿童档案
- `kid-diary-conversations` - 对话记录
- `kid-diary-diaries` - 日记
- `kid-diary-points` - 积分

### 安全提示

⚠️ **已知安全折衷**：API Key 暴露在前端是本版本的有意取舍——这是个人验证用的轻量原型，不面向公网用户。后续正式版会迁移到后端代理模式。

## License

MIT
