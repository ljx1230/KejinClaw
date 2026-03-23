# 模块 03：packages/tui（pi-tui）

`packages/tui` 提供终端 UI 组件与渲染能力，是交互式 `pi` 模式的显示基础。

## 模块定位

- 组件化终端渲染（编辑器、Markdown、选择器等）
- 键盘输入与焦点管理
- 差分渲染减少闪烁

## 关键文件

- `src/tui.ts`：TUI 主循环与渲染协调
- `src/terminal.ts`：终端能力封装
- `src/components/*`：Editor/Markdown/SelectList 等组件
- `src/keys.ts`：键位识别与匹配

## 渲染模型

```mermaid
flowchart LR
    input["键盘输入"] --> tui["TUI"]
    tui --> comps["组件 render(width)"]
    comps --> lines["当前帧行缓冲"]
    lines --> diff["与上帧做 diff"]
    diff --> term["终端输出更新"]
```

## 设计要点

1. **保留模式组件树**：组件负责自己的 render。
2. **差分更新**：只刷新变化部分，降低闪烁。
3. **可焦点组件**：通过 `CURSOR_MARKER` 协调光标与输入法位置。

## 在 KejinClaw 中怎么用

- 你当前主入口是 `mom`（Slack），基本不直接依赖 TUI。
- 若后续做本地交互 CLI（`pi`），TUI 会成为关键。

## 常见排查

- 输入异常：检查 keybinding 与终端兼容性。
- 显示闪烁：确认是否频繁全量重绘。
- 光标错位：优先检查组件是否正确输出光标标记。
