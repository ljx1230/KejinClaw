# KejinClaw 模块细节文档索引

本目录用于深入理解 KejinClaw 的核心模块（精简版：ai/agent/coding-agent/mom/tui）。

## 文档列表

- `01-ai.md`：`packages/ai`（统一 LLM API）
- `02-agent-core.md`：`packages/agent`（Agent 循环）
- `03-tui.md`：`packages/tui`（终端 UI 与差分渲染）
- `04-coding-agent.md`：`packages/coding-agent`（CLI 与会话系统）
- `05-mom.md`：`packages/mom`（Slack 入口与执行编排）

## 模块关系图

```mermaid
flowchart TB
    ai["packages/ai\n统一 LLM API"]
    agent["packages/agent\nAgent Loop"]
    tui["packages/tui\nTerminal UI"]
    coding["packages/coding-agent\nCLI + SDK"]
    mom["packages/mom\nSlack Bot"]

    agent --> ai
    coding --> ai
    coding --> agent
    coding --> tui
    mom --> ai
    mom --> agent
    mom --> coding
```

## 建议阅读顺序

1. `01-ai.md`（先理解模型调用抽象）
2. `02-agent-core.md`（理解循环与工具回路）
3. `04-coding-agent.md`（理解 CLI/Session/Tools）
4. `05-mom.md`（理解你当前项目主入口）
5. `03-tui.md`（需要终端交互再深挖）
