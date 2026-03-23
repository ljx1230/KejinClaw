# KejinClaw 实现指南

> 基于 pi-mono + pm2 + IM 的 OpenClaw 实现（按 README 步骤 8 改造）

---

## 一、目标

- **KejinClaw**：你的 coding agent
- 能力：pi-mono 的编码能力 + pm2 常驻 + IM（Slack / 飞书）接入

**改造范围**：只改 `packages/mom/src/agent.ts` 几行 + 环境变量 + pm2，**不改 pi-ai 的 provider 代码**。

---

## 二、实现步骤（与 README 步骤 8 一致）

### Step 1：Clone 与构建

```bash
git clone https://github.com/badlogic/pi-mono.git
cd pi-mono
npm install
npm run build
```

### Step 2：修改 mom 模型配置（仅改 agent.ts）

编辑 `packages/mom/src/agent.ts`，找到：
```typescript
const model = getModel("anthropic", "claude-sonnet-4-5");
```
在这行**下面**添加：

```typescript
model.id = process.env.ANTHROPIC_MODEL_ID || "claude-sonnet-4-5";
if (process.env.ANTHROPIC_BASE_URL) model.baseUrl = process.env.ANTHROPIC_BASE_URL;
```

修改后需重新构建：`npm run build`（在 pi-mono 根目录执行）

> Kimi、智谱等提供 Anthropic 兼容 API，沿用 pi-ai 的 anthropic provider 即可，**无需改 provider 代码**。

### Step 3：配置 LLM 环境变量（以 Kimi 为例）

```bash
export ANTHROPIC_MODEL_ID=kimi-k2.5
export ANTHROPIC_BASE_URL=https://api.moonshot.cn/anthropic
export ANTHROPIC_API_KEY=sk-m7q...
```

### Step 4：安装 pm2 并启动 mom

```bash
npm install -g pm2
pm2 start packages/mom/dist/main.js --name mom --interpreter node -- --sandbox=host ./packages/mom/data
pm2 save
pm2 startup  # 可选：开机自启
```

### Step 5：Slack 接入（约 2h）

参考 [slack-bot-minimal-guide](https://github.com/badlogic/pi-mono/blob/main/packages/mom/docs/slack-bot-minimal-guide.md)：

1. 创建 Slack App，获取 Bot Token、App Token
2. 启用 Socket Mode
3. 订阅 `app_mention`、`message.im` 等
4. 配置环境变量：

```bash
export SLACK_BOT_TOKEN=xoxb-...
export SLACK_APP_TOKEN=xapp-...
```

5. 重启 pm2：`pm2 restart mom`

恭喜！你已经打造了属于你自己的 OpenClaw，可以在 Slack 上与它对话。

### Step 6：飞书接入（可选，约 4–6h）

1. 创建飞书应用，获取 `app_id`、`app_secret`
2. 新建 `packages/mom/src/feishu.ts`，仿照 `slack.ts`：
   - 连接飞书（WebSocket 或 事件订阅）
   - 接收消息 → 转成 `{ text, userId, channelId }`
   - 调用 `agent.ts` 的逻辑
   - 将回复发回飞书
3. 新建 `packages/mom/src/main-feishu.ts` 作为入口，或通过 `--im=feishu` 切换

---

## 三、项目结构建议（KejinClaw 独立 repo）

若想把 KejinClaw 做成独立项目（例如面试展示）：

```
KejinClaw/
├── package.json          # 依赖 @mariozechner/pi-mom 或 fork 的 pi-mono
├── ecosystem.config.js   # pm2 配置
├── src/
│   └── feishu-adapter.ts # 飞书 adapter（若需要）
├── .env.example
└── README.md
```

或直接 fork pi-mono，在 `packages/mom` 下改，保持 monorepo 结构。

---

## 四、pm2 配置示例

`ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'kejinclaw',
    script: 'packages/mom/dist/main.js',
    interpreter: 'node',
    args: '--sandbox=host ./packages/mom/data',
    cwd: '/path/to/pi-mono',
    env: {
      ANTHROPIC_MODEL_ID: 'kimi-k2.5',
      ANTHROPIC_BASE_URL: 'https://api.moonshot.cn/anthropic',
    },
    env_file: '.env',  // 或手动配置 env
  }],
};
```

启动：`pm2 start ecosystem.config.js`

---

## 五、与 AI 协作时的提示词示例

让 Cursor/Claude 帮忙时，可以这样写：

1. **改模型配置**：
   > 根据 `docs/modules/05-pi-mom.md` 的「改造 KejinClaw 的关键点」一节，在 `packages/mom/src/agent.ts` 中添加对 `ANTHROPIC_MODEL_ID` 和 `ANTHROPIC_BASE_URL` 的支持。

2. **写飞书 adapter**：
   > 参考 `packages/mom/src/slack.ts` 和 `main.ts`，写一个飞书 adapter。飞书消息结构是 …，需要转成和 Slack 类似的 `{ text, user, channel }`，然后调用 agent。

3. **排查问题**：
   > 根据 `ARCHITECTURE-ANALYSIS.md` 的数据流，mom 收不到 Slack 消息时，应该检查哪些环节？

---

## 六、时间与产出

| 阶段 | 时间 | 产出 |
|------|------|------|
| 基础跑通 | 2h | pm2 + Slack 可用 |
| 飞书接入 | 4–6h | 支持飞书 |
| 文档与简历 | 1–2h | 可展示的 KejinClaw 项目 |

**总计**：约 8–10h，在 16h 预算内有充足余量。

---

*建议先完成 Slack 版本，再考虑飞书。*
