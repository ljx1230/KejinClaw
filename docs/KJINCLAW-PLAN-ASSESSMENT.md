# KejinClaw 实现思路评估

> 目标：实现你的 OpenClaw（KejinClaw）= pi-mono + pm2 + IM 接入

---

## 一、你的计划 vs README 建议

| 维度 | 你的计划 | README 步骤 8 实际建议 |
|------|----------|------------------------|
| **核心动作** | vibe coding 从零实现 | **改造 pi-mono**（改配置、改 mom） |
| **pi-mono** | 作为参考，自己写一遍 | 直接使用，小改即可 |
| **工作量** | 2 天 × 8 小时 = 16h | 约 1 小时（按 README 预估） |

**结论**：README 更偏向「**站在 pi-mono 肩膀上改**」，而不是「从零再造一个」。

---

## 二、两条可行路径

### 路径 A：改造 pi-mono（推荐，快且稳）

```
pi-mono (clone) 
  → 在 packages/mom/src/agent.ts 加几行（覆盖 model.id、model.baseUrl）
  → 不改 pi-ai provider 代码
  → pm2 跑 mom
  → 接入 Slack（已有）/ 飞书（需写 adapter）
```

**优点**：
- 直接复用成熟代码，不重复造轮子
- 16h 内可完成，且大部分时间在调试 IM 接入
- 适合面试展示：「我基于 pi-mono 做了 KejinClaw，接入 pm2 和飞书」

**缺点**：
- 对 pi-mono 内部实现理解会浅一些

---

### 路径 B：从零 vibe coding（不推荐）

```
看架构文档 → 用 Cursor/Claude 写 KejinClaw
  → 实现 pi-ai 类似层
  → 实现 agent 循环
  → 实现 tools
  → 接入 pm2、IM
```

**优点**：
- 对每个模块理解更深

**缺点**：
- 16h 大概率不够，容易卡在细节（流式、OAuth、工具参数校验等）
- 容易变成「抄 pi-mono 结构但 bug 一堆」
- 面试时很难证明「这是你自己设计的」

---

## 三、建议：路径 A + 适度深入

1. **先用路径 A 跑通**：改 mom、pm2、Slack，先有一个可用的 KejinClaw。
2. **再选择性深入**：用已有的模块文档，让 AI 帮你讲解 `agent-loop`、`sdk`、mom 的 IM 适配逻辑。
3. **如需飞书**：在 mom 上写一个「飞书 adapter」，仿照 Slack 的 `main.ts` + `slack.ts`，把事件和消息映射过去。

这样既能在 16h 内完成，又能说清楚「我理解 pi-mono 的架构，并基于它做了扩展」。

---

## 四、改造边界（按 README 步骤 8）

**需要改的**（仅 mom）：
- `packages/mom/src/agent.ts`：在 `getModel(...)` 后加两行，用环境变量覆盖 `model.id`、`model.baseUrl`

**不需要改的**：
- pi-ai 的 provider 代码（Kimi、智谱等用 Anthropic 兼容 API，沿用 anthropic provider）
- pi-agent-core、pi-coding-agent 等

**适合 vibe coding 的部分**（若需扩展）：
- 飞书 / 钉钉等 IM adapter（仿 mom 的 Slack 部分）
- pm2 配置、环境变量
- 简单业务逻辑（如「根据 channel 选择不同 prompt」）

---

## 五、KejinClaw 推荐架构（基于改造）

```mermaid
flowchart TB
    subgraph 用户侧
        Slack["Slack"]
        飞书["飞书 (可选)"]
    end

    subgraph KejinClaw
        mom["pi-mom (改 model 配置)"]
        adapter["飞书 Adapter (新增)"]
    end

    subgraph pi-mono 核心
        agent["pi-agent-core"]
        ai["pi-ai"]
        tools["read, bash, edit, write"]
    end

    Slack --> mom
    飞书 --> adapter
    adapter --> mom
    mom --> agent
    agent --> ai
    agent --> tools

    pm2["pm2"] -.->|守护进程| mom
```

**你要改的代码**：
1. **mom 的 agent.ts**：在 `getModel("anthropic", "claude-sonnet-4-5")` 下加两行，覆盖 `model.id`、`model.baseUrl`（不动 provider）
2. **飞书 adapter**（若需要）：仿 `packages/mom/src/slack.ts` + `main.ts`
3. **pm2**：命令行或 `ecosystem.config.js`

---

## 六、时间估算（路径 A）

| 任务 | 预估 | 说明 |
|------|------|------|
| 改 mom model 配置 | 0.5h | 按 README 来 |
| pm2 启动与验证 | 0.5h | 跑起来、看日志 |
| Slack 接入与联调 | 2h | 按 slack-bot-minimal-guide |
| 飞书 adapter（若做） | 4–6h | 仿 mom 结构，对接飞书 API |
| 文档、简历整理 | 1–2h | 面试用 |

**合计**：约 8–11 小时，比 16h 更有余量。

---

## 七、文档使用方式

- **总览**：`ARCHITECTURE-ANALYSIS.md`
- **分模块**：`docs/modules/01-pi-ai.md` 等，需要深挖某个包时用
- **实现**：`docs/modules/06-KEJINCLAW-IMPLEMENTATION-GUIDE.md`

问 AI 时可以说：「根据 `docs/modules/05-pi-mom.md`，帮我写一个飞书 adapter，把 message 转成和 Slack 类似的格式交给 agent。」

---

*结论：优先走「改造 pi-mono」路线，用 vibe coding 做 IM adapter 和配置，而不是从零重写 pi-mono。*
