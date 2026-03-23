# 模块 05：pi-mom（IM 接入核心）

> Slack 机器人，将消息委托给 pi coding agent

---

## 职责

- 连接 Slack（Socket Mode）
- 接收 `@mention`、DM、channel 消息
- 调用 pi 的 agent 处理
- 在 thread 中回复进度和结果

---

## 依赖关系

```mermaid
flowchart LR
    mom["pi-mom"]
    coding["pi-coding-agent"]
    agent["pi-agent-core"]
    ai["pi-ai"]
    
    mom --> coding
    mom --> agent
    mom --> ai
```

---

## 目录结构

```
packages/mom/src/
├── main.ts        # 入口：Slack Socket Mode
├── slack.ts       # Slack 客户端、事件处理
├── agent.ts       # Agent 逻辑：构建 prompt、调用 agent、处理结果
├── sandbox.ts     # 可选沙箱（Anthropic Sandbox）
├── context.ts     # 上下文构建
├── tools/         # read, bash, edit, write（适配 Slack 环境）
├── events.ts      # 事件监听
├── store.ts       # 存储
└── ...
```

---

## 数据流

```mermaid
sequenceDiagram
    participant Slack
    participant main
    participant slack_ts as slack.ts
    participant agent_ts as agent.ts
    participant pi_agent as pi-agent

    Slack->>main: Socket Mode 连接
    Slack->>slack_ts: app_mention / message
    slack_ts->>slack_ts: ack()
    slack_ts->>agent_ts: 处理消息
    agent_ts->>agent_ts: 构建 context（channel 历史等）
    agent_ts->>pi_agent: agentLoop(prompts, context)
    pi_agent->>pi_agent: 执行 tools
    agent_ts->>slack_ts: 回复到 thread
    slack_ts->>Slack: chat.postMessage
```

---

## 关键代码位置

| 文件 | 作用 |
|------|------|
| `main.ts` | 启动 Socket Mode，注册事件 |
| `slack.ts` | `SocketModeClient`、`WebClient`，`app_mention`、`message` 处理 |
| `agent.ts` | `getModel()`、构建 system prompt、调用 agent、将结果 post 到 thread |

---

## 改造 KejinClaw 的关键点

### 1. 修改模型配置（README 步骤 8，**仅改 mom，不动 provider**）

pi-mono 默认 hardcode 了模型，只需在 `agent.ts` 里用环境变量覆盖即可，**无需改 pi-ai 的 provider 代码**。

在 `agent.ts` 中找到：
```typescript
const model = getModel("anthropic", "claude-sonnet-4-5");
```
在这行**下面**添加：

```typescript
model.id = process.env.ANTHROPIC_MODEL_ID || "claude-sonnet-4-5";
if (process.env.ANTHROPIC_BASE_URL) model.baseUrl = process.env.ANTHROPIC_BASE_URL;
```

Kimi、智谱等提供 Anthropic 兼容 API，沿用现有 anthropic provider 即可，无需新增 provider。

### 2. 飞书 Adapter 思路

仿照 `slack.ts` + `main.ts`：

1. **飞书 SDK**：用飞书机器人/应用 API 接收消息
2. **事件映射**：`飞书 message` → `{ text, user, channel }` 类似结构
3. **调用 agent**：复用 `agent.ts` 的逻辑，只改「输入从哪里来、输出发到哪里」
4. **新建**：`feishu.ts`、`main-feishu.ts`，或通过配置切换 `slack` | `feishu`

### 3. IM 抽象（可选）

若要支持多种 IM，可抽象一层：

```typescript
interface IMAdapter {
  start(): Promise<void>;
  onMessage(handler: (msg: { text: string; userId: string; channelId: string }) => void);
  send(channelId: string, text: string): Promise<void>;
}
```

`slack.ts` 和 `feishu.ts` 分别实现该接口，`agent.ts` 只依赖 `IMAdapter`。

---

## 参考文档

- `packages/mom/docs/slack-bot-minimal-guide.md`：最小 Slack Bot 示例
