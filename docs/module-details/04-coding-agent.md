# 模块 04：packages/coding-agent（pi-coding-agent）

`packages/coding-agent` 是通用 CLI Agent 层，封装了参数解析、会话、工具、扩展、模式切换。

## 模块定位

- `pi` 命令入口
- 会话管理（continue/resume/fork/tree）
- 工具集管理（read/bash/edit/write 及只读工具）
- 交互模式（interactive/print/rpc/json）

## 关键文件

- `src/main.ts`：主入口，参数解析与模式分发
- `src/core/sdk.ts`：`createAgentSession()`
- `src/core/agent-session.ts`：会话生命周期
- `src/core/tools/index.ts`：工具组合与映射
- `src/modes/*`：交互、打印、RPC 模式

## 启动流程

```mermaid
flowchart TB
    cli["cli.ts"] --> main["main(args)"]
    main --> parse["parseArgs"]
    parse --> resources["加载 settings/extensions/skills"]
    resources --> session["createAgentSession"]
    session --> mode{"模式"}
    mode --> interactive["InteractiveMode"]
    mode --> print["runPrintMode"]
    mode --> rpc["runRpcMode"]
```

## 工具体系

```mermaid
flowchart LR
    codingTools["codingTools"] --> read["read"]
    codingTools --> bash["bash"]
    codingTools --> edit["edit"]
    codingTools --> write["write"]

    readOnly["readOnlyTools"] --> r2["read"]
    readOnly --> grep["grep"]
    readOnly --> find["find"]
    readOnly --> ls["ls"]
```

## 设计要点

1. **模式解耦**：同一会话核心可复用到 TUI、print、RPC。
2. **资源加载统一**：settings、extensions、skills、prompts 统一注入。
3. **工具可配置**：默认 codingTools，可切只读工具集。

## 在 KejinClaw 中怎么用

- `mom` 会直接复用 `coding-agent` 的会话与工具能力。
- 你当前改造主要是 `mom`，但这层是运行能力基础。

## 常见排查

- 模型不可用：看 `model-resolver` 与 auth 配置。
- 会话不持久：检查 session directory 与权限。
- 工具不可调用：确认传入 tools 列表是否被覆盖。
