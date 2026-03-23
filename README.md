# KejinClaw

基于 `pi-mono` 改造的 OpenClaw，实现了：
- 使用 `packages/mom` 作为核心 Agent 入口
- 使用 `pm2` 常驻运行与自动重启
- 支持 Slack IM 接入（后续可扩展飞书）

## 快速开始

```bash
npm install
npm run build
cp .env.example .env
pm2 start ecosystem.config.js
pm2 logs kejinclaw
```

## 模型切换（无需修改 provider）

`packages/mom/src/agent.ts` 已支持：

```ts
model.id = process.env.ANTHROPIC_MODEL_ID || model.id;
if (process.env.ANTHROPIC_BASE_URL) model.baseUrl = process.env.ANTHROPIC_BASE_URL;
```

可以通过环境变量接入 Kimi/智谱等 Anthropic 兼容 API：

```bash
ANTHROPIC_MODEL_ID=kimi-k2.5
ANTHROPIC_BASE_URL=https://api.moonshot.cn/anthropic
ANTHROPIC_API_KEY=sk-...
```

## 核心文档

- `ARCHITECTURE-ANALYSIS.md`
- `docs/KJINCLAW-PLAN-ASSESSMENT.md`
- `docs/modules/05-pi-mom.md`
- `docs/modules/06-KEJINCLAW-IMPLEMENTATION-GUIDE.md`

## 模块细节文档（新增）

- `docs/module-details/README.md`（总索引 + 总体关系图）
- `docs/module-details/01-ai.md`
- `docs/module-details/02-agent-core.md`
- `docs/module-details/03-tui.md`
- `docs/module-details/04-coding-agent.md`
- `docs/module-details/05-mom.md`

## Slack 接入说明

- `packages/mom/docs/slack-bot-minimal-guide.md`
