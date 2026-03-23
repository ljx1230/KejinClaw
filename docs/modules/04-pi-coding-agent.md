# 模块 04：pi-coding-agent

> 编码助手 CLI，整合 ai + agent + tui

---

## 职责

- 提供 `pi` 命令，支持交互式、print、RPC 模式
- 会话管理、工具、扩展、Skills、主题
- 对外暴露 SDK：`createAgentSession`

---

## 依赖关系

```mermaid
flowchart LR
    coding["pi-coding-agent"]
    agent["pi-agent-core"]
    ai["pi-ai"]
    tui["pi-tui"]
    
    coding --> agent
    coding --> ai
    coding --> tui
```

---

## 目录结构（精简）

```
packages/coding-agent/src/
├── cli.ts, main.ts     # 入口
├── config.ts
├── modes/
│   ├── interactive/    # TUI 模式
│   ├── print-mode.ts   # 非交互
│   └── rpc/            # JSON-RPC
├── core/
│   ├── agent-session.ts   # 会话核心
│   ├── sdk.ts             # createAgentSession
│   ├── tools/             # read, bash, edit, write, grep, find, ls
│   ├── extensions/        # 扩展系统
│   ├── compaction/        # 上下文压缩
│   ├── session-manager.ts
│   ├── model-registry.ts
│   └── resource-loader.ts
└── ...
```

---

## 运行模式

| 模式 | 触发 | 用途 |
|------|------|------|
| Interactive | 默认，有 TTY | 终端交互 |
| Print | `-p` / `--print` | 单次调用，直接输出 |
| RPC | `--mode rpc` | 通过 stdin/stdout JSON-RPC 集成 |
| JSON | `--mode json` | 输出 JSONL 事件流 |

---

## SDK 用法

```typescript
import { createAgentSession } from "@mariozechner/pi-coding-agent";

const { session } = await createAgentSession({
  cwd: process.cwd(),
  model: getModel("anthropic", "claude-sonnet-4-5"),
  // tools, sessionManager, ...
});

await session.prompt("列出当前目录的 ts 文件");
```

---

## KejinClaw 相关

- **mom** 通过 SDK 使用 coding-agent 的能力（tools、会话等）
- **RPC 模式**：可作为另一种集成方式（如其他进程通过 stdin/stdout 调用）
- 改造 KejinClaw 时，通常改 mom，而不是直接改 coding-agent
