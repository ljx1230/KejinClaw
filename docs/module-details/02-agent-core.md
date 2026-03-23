# 模块 02：packages/agent（pi-agent-core）

`packages/agent` 是 Agent 执行引擎，负责把“用户消息 + 工具调用 + 模型输出”串成循环。

## 模块定位

- 执行 Agent Loop
- 管理工具调用与回填
- 输出统一事件流

## 关键文件

- `src/agent-loop.ts`：核心循环（`agentLoop` / `agentLoopContinue`）
- `src/agent.ts`：`Agent` 类封装状态、订阅与消息队列
- `src/types.ts`：事件、工具、上下文类型

## 循环流程

```mermaid
flowchart TB
    start["prompts + context"] --> call["调用 pi-ai stream"]
    call --> check{"返回 tool_call?"}
    check -->|否| done["输出最终 assistant 消息"]
    check -->|是| exec["执行工具"]
    exec --> append["把 tool result 写回 context"]
    append --> call
```



## 事件模型

Agent 层主要关心：

- 文本增量（便于 UI 流式显示）
- 工具调用开始/结束
- 停止原因（正常结束、溢出、中断等）

## 设计要点

1. **循环可继续**：`agentLoopContinue` 支持恢复/重试。
2. **与 provider 解耦**：底层调用 `pi-ai`，不绑定特定厂商。
3. **工具校验**：调用前做参数校验，降低工具执行错误率。

## 在 KejinClaw 中怎么用

- `mom` 和 `coding-agent` 都复用这层。
- 你通常不需要改这里，除非要自定义循环策略（如步数限制、策略切换）。

## 常见排查

- 工具参数报错：检查 tool schema 与模型输出参数是否一致。
- 反复循环不结束：看是否工具结果持续触发新的 tool_call。
- 上下文异常：确认最后一条消息角色是否合法（不是 assistant）。

