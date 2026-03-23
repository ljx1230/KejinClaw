# 模块 05：packages/mom（KejinClaw 当前主入口）

`packages/mom` 是你当前项目的核心运行入口：接收 Slack 消息，调用 Agent，回帖输出结果。

## 模块定位

- Socket Mode 接入 Slack
- 把消息转成 Agent 输入
- 将 Agent 的过程与结果回传到主消息/线程
- 管理工作目录、上下文和工具执行

## 关键文件

- `src/main.ts`：程序入口，参数解析、runner、事件分发
- `src/slack.ts`：Slack 连接与消息 API
- `src/agent.ts`：模型配置、Agent 执行、结果回写
- `src/tools/*`：mom 侧工具定义（read/bash/edit/write）
- `src/context.ts`：上下文与日志同步
- `src/sandbox.ts`：host/docker 执行隔离

## 运行链路

```mermaid
sequenceDiagram
    participant User as Slack用户
    participant Slack as Slack事件
    participant Main as main.ts
    participant Runner as agent.ts
    participant Agent as agent-core
    participant AI as pi-ai

    User->>Slack: @mom 提问 / DM
    Slack->>Main: app_mention / message 事件
    Main->>Runner: run(ctx, store)
    Runner->>Agent: 组装 prompts + tools + context
    Agent->>AI: stream(model, context)
    AI-->>Agent: text/tool_call 流
    Agent-->>Runner: 最终结果 + 中间事件
    Runner-->>Main: 回复文本/线程详情
    Main-->>Slack: chat.postMessage
```

## KejinClaw 已做改造

`src/agent.ts` 已加入模型覆盖：

```ts
model.id = process.env.ANTHROPIC_MODEL_ID || model.id;
if (process.env.ANTHROPIC_BASE_URL) model.baseUrl = process.env.ANTHROPIC_BASE_URL;
```

这意味着你可以：
- 不改 provider 代码
- 仅通过环境变量切换到 Anthropic 兼容接口

## 环境变量（关键）

- `MOM_SLACK_APP_TOKEN`
- `MOM_SLACK_BOT_TOKEN`
- `ANTHROPIC_API_KEY`
- （可选）`ANTHROPIC_MODEL_ID`
- （可选）`ANTHROPIC_BASE_URL`

> 注意：mom 代码里默认读取 `MOM_SLACK_*`，和你自己封装的 `.env` 变量名要对应。

## 常见排查

1. **Slack 连不上**：先查 `MOM_SLACK_APP_TOKEN` / `MOM_SLACK_BOT_TOKEN`。
2. **模型失败**：查 `ANTHROPIC_API_KEY` 与 base URL。
3. **命令执行异常**：看 `--sandbox` 模式和工作目录权限。
4. **线程没回复**：检查 `slack.ts` 的 ack 与 post 流程。
