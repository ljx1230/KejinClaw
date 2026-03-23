# 模块 01：pi-ai

> 统一 LLM API，抽象各提供商差异

---

## 职责

- 用统一接口调用 OpenAI、Anthropic、Google、Bedrock、Mistral、OpenRouter 等
- 流式输出、工具调用、OAuth、token 与成本统计

---

## 依赖关系

```mermaid
flowchart LR
    pi_ai["pi-ai"]
    OpenAI["OpenAI SDK"]
    Anthropic["Anthropic SDK"]
    Google["Google SDK"]
    
    pi_ai --> OpenAI
    pi_ai --> Anthropic
    pi_ai --> Google
```

**无 pi 内部依赖**，可独立使用。

---

## 目录结构

```
packages/ai/src/
├── index.ts              # 主入口
├── stream.ts             # 核心流式调用
├── types.ts              # 类型定义
├── models.ts             # 模型解析
├── models.generated.ts   # 自动生成的模型注册表
├── api-registry.ts       # API 注册
├── env-api-keys.ts       # 环境变量 API Key
├── providers/
│   ├── register-builtins.ts
│   ├── anthropic.ts
│   ├── openai-responses.ts
│   ├── openai-completions.ts
│   ├── google.ts
│   ├── mistral.ts
│   ├── amazon-bedrock.ts
│   └── ...
├── utils/
│   ├── oauth/            # OAuth 登录
│   ├── validation.ts     # 参数校验
│   └── ...
└── bedrock-provider.ts
```

---

## 核心 API

| API | 作用 |
|-----|------|
| `stream(model, context, options)` | 流式调用，返回事件流 |
| `getModel(provider, modelId)` | 获取模型配置 |
| `streamSimple()` | 简化版流式接口 |

---

## KejinClaw 相关

- **无需改 pi-ai**：改造时只改 `packages/mom/src/agent.ts`，不改 provider 代码
- **原理**：Kimi、智谱等提供 Anthropic 兼容 API，沿用现有 anthropic provider 即可
- **模型切换**：在 mom 的 `agent.ts` 中覆盖 `model.id`、`model.baseUrl`，通过环境变量传入
