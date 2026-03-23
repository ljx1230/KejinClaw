# 模块 03：pi-agent-core

> Agent 运行时：循环调用 LLM + 执行工具

---

## 职责

- 实现 Agent 循环：prompt → LLM → 若有 tool_call → 执行工具 → 将结果加入 context → 再调用 LLM
- 状态管理、消息队列、传输抽象

---

## 依赖关系

```mermaid
flowchart LR
    agent["pi-agent-core"]
    ai["pi-ai"]
    agent --> ai
```

---

## 目录结构

```
packages/agent/src/
├── index.ts
├── agent.ts         # Agent 类
├── agent-loop.ts    # 核心循环逻辑
├── proxy.ts         # 代理/传输
└── types.ts
```

---

## 核心流程

```mermaid
flowchart TB
    A["agentLoop(prompts, context, config)"]
    B["将 prompts 加入 context"]
    C["streamFn(context) 调用 pi-ai"]
    D{"事件类型?"}
    E["text_delta → 累积文本"]
    F["tool_call → 执行工具"]
    G["将 tool result 加入 context"]
    H["继续 streamFn (递归)"]
    I["stop → 返回"]
    
    A --> B --> C --> D
    D -->|text| E --> C
    D -->|tool_call| F --> G --> H --> C
    D -->|stop| I
```

---

## 核心 API

| API | 作用 |
|-----|------|
| `agentLoop(prompts, context, config)` | 从新 prompt 开始循环 |
| `agentLoopContinue(context, config)` | 从已有 context 继续（重试等） |
| `Agent` 类 | 封装状态、事件订阅、消息队列 |

---

## KejinClaw 相关

- **直接用**：通过 coding-agent 或 mom 间接使用，一般不需改
- **理解重点**：`agent-loop.ts` 的 `runAgentLoop`，了解工具如何被调用、结果如何回传
