# 模块 02：pi-tui

> 终端 UI 库，支持差分渲染

---

## 职责

- 终端界面组件：编辑器、Markdown、选择列表等
- 差分渲染，减少整屏重绘和闪烁
- 追加式输出，利用终端自带滚动

---

## 依赖关系

```mermaid
flowchart LR
    pi_tui["pi-tui"]
    chalk["chalk"]
    marked["marked"]
    
    pi_tui --> chalk
    pi_tui --> marked
```

**无 pi 内部依赖**。

---

## 目录结构

```
packages/tui/src/
├── index.ts
├── tui.ts           # TUI 主类
├── terminal.ts      # 终端输出
├── components/
│   ├── editor.ts    # 多行编辑器
│   ├── markdown.ts  # Markdown 渲染
│   ├── select-list.ts
│   ├── settings-list.ts
│   └── ...
├── editor-component.ts
├── autocomplete.ts
├── fuzzy.ts
└── ...
```

---

## 组件体系

```mermaid
flowchart TB
    TUI["TUI"]
    Container["Container"]
    Editor["Editor"]
    Markdown["Markdown"]
    SelectList["SelectList"]
    
    TUI --> Container
    Container --> Editor
    Container --> Markdown
    Container --> SelectList
```

- `Component`：`render(width)` 返回行数组，可选 `handleInput(data)`
- `Container`：垂直排列子组件

---

## KejinClaw 相关

- **mom 模式**：不用 TUI，走 Slack/飞书，可不关注
- **若做 CLI 版 KejinClaw**：可直接依赖 `@mariozechner/pi-tui`
