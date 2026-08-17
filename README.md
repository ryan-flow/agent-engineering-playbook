# 「Agent 工程手册」中大型项目的多 Agent 协作方法论

> 面向真实生产环境、面向中大型项目的 AI Agent 工程实践。不讲怎么写提示词，讲怎么让多个 Agent 在同一个仓库里不互相打架。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Docs: 中文](https://img.shields.io/badge/Docs-中文-red.svg)](./README.md)
[![English](https://img.shields.io/badge/Docs-English-lightgrey.svg)](./README.en.md)

## 这是什么

一组用于**中大型项目**的 Agent 工程方法论。与「调试技巧」类内容的区别在于关注点不同：

| 关注点 | 典型问题 |
|---|---|
| 不是「怎么让 Agent 写对这段代码」 | 而是「三个 Agent 同时改路由表怎么办」 |
| 不是「怎么调试一个报错」 | 而是「并行分支按什么顺序合并才不返工」 |
| 不是「怎么让 Agent 更聪明」 | 而是「Agent 会话中断时仓库处于什么状态」 |

每条方法论都包含：**判断标准**（该不该用）、**不可违背的规则**、**可直接复制的模板**、**度量与止损信号**、**外部依据**。

## 方法论列表

| 方法论 | 一句话结论 | 适用场景 |
|---|---|---|
| [多 Agent 协作](./methodologies/multi-agent-collaboration/) | 并行开发的上限由「写耦合度」决定，不由 Agent 数量决定 | 3 周以上、基于开源框架二次开发、2 个以上 Agent 并行推进 |

## 三十秒了解

**五条不可违背的规则：**

1. **单写者** — 任一文件同一时刻只有一个 Agent 可写
2. **契约先冻结** — 主干先具备可执行基线，接口和数据结构先冻结，再分发
3. **开发并行，集成串行** — 活跃分支 ≤ 3，合并顺序由集成人排定
4. **证据即验收** — Agent 的自述不算数，可复跑的命令和产物才算
5. **不可逆动作需人签字** — 删除、强推、动生产数据、加依赖，只能提议

**三条反直觉的事实：**

- 多 Agent 买的是**准确率**，不是速度。墙钟时间不会显著缩短，成本会明显上升。
- Agent 从 2 个加到 4 个可能变好，加到 8 个通常变差。**分派对不对，比 Agent 多不多重要得多。**
- 「先单 Agent 跑，失败了再上多 Agent」是纯浪费：时间成本近似相加，收益和直接上多 Agent 差不多。

详见 [完整方法论](./methodologies/multi-agent-collaboration/METHODOLOGY.md)。

## 安装

### 作为 Agent Skill（Cursor / Claude Code）

```bash
# Cursor（用户级）
mkdir -p ~/.cursor/skills/multi-agent-collaboration
curl -o ~/.cursor/skills/multi-agent-collaboration/SKILL.md \
  https://raw.githubusercontent.com/ryan-flow/agent-engineering-playbook/main/methodologies/multi-agent-collaboration/SKILL.md

# Claude Code（用户级）
mkdir -p ~/.claude/skills/multi-agent-collaboration
curl -o ~/.claude/skills/multi-agent-collaboration/SKILL.md \
  https://raw.githubusercontent.com/ryan-flow/agent-engineering-playbook/main/methodologies/multi-agent-collaboration/SKILL.md
```

### 作为项目协作规则

把协作宪法放进目标仓库根目录，Agent 开工前会自动读到：

```bash
curl -o AGENTS.md \
  https://raw.githubusercontent.com/ryan-flow/agent-engineering-playbook/main/methodologies/multi-agent-collaboration/templates/AGENTS.template.md
```

然后替换文件里的 `<>` 占位符。

### 手动

`methodologies/` 下每个目录都是自包含的 Markdown，直接复制到任何地方都能用。

## 模板

Day 0 分发任务之前应当产出的四份文件：

| 模板 | 放在哪 | 用途 |
|---|---|---|
| [`AGENTS.template.md`](./methodologies/multi-agent-collaboration/templates/AGENTS.template.md) | 目标仓库根目录，重命名为 `AGENTS.md` | 协作宪法，所有 Agent 开工前必读 |
| [`write-boundary-matrix.md`](./methodologies/multi-agent-collaboration/templates/write-boundary-matrix.md) | 目标仓库 `docs/` | 争用资产属主表、Agent 分工表、集成列车 |
| [`contract-freeze-list.md`](./methodologies/multi-agent-collaboration/templates/contract-freeze-list.md) | 目标仓库 `docs/` | 基线状态检查、冻结件登记、变更流程 |
| [`handoff.md`](./methodologies/multi-agent-collaboration/templates/handoff.md) | 目标仓库 `docs/` | 会话中断时的强制交付物 |
| [`maturity-self-assessment.md`](./methodologies/multi-agent-collaboration/templates/maturity-self-assessment.md) | 任意 | 20 项打分表，每两周一次 |

## 目录结构

```text
.
├── methodologies/
│   └── multi-agent-collaboration/
│       ├── README.md          # 该方法论的索引与用法
│       ├── METHODOLOGY.md     # 完整方法论
│       ├── SKILL.md           # Agent Skill 格式（带触发条件）
│       └── templates/         # 可直接复制的模板
├── CONTRIBUTING.md
├── CHANGELOG.md
└── LICENSE
```

## 依据

方法论不是凭感觉总结的，主要外部依据：

- **Anthropic** 多 Agent 研究系统工程复盘 — 编排者/工作者模式、任务边界、token 成本，以及编码类任务为何不适合天真并行
- **CAID**（arXiv 2603.21489）— 依赖图、独立 worktree、受限共享文件、串行过测合并、并行度非单调、分派质量决定成败
- **OpenAI Symphony** — 隔离工作区、仓库内策略文件、并发上限、工作证明
- **DORA** 主干开发 — 三个或更少活跃分支、短寿命分支、每日合入
- **Cognition** — 共享上下文，以及「动作隐含决策，冲突的决策产生糟糕结果」

完整引用与链接见 [方法论附录 A](./methodologies/multi-agent-collaboration/METHODOLOGY.md#附录-a参考依据)。

## 贡献

欢迎提交新的方法论。格式要求见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

原则：**只收来自真实项目的经验。**每条方法论都要能回答「你是怎么踩到这个坑的」。

## 相关仓库

- [coding-methodologies](https://github.com/ryan-flow/coding-methodologies) — 偏调试与排查技巧的方法论合集

## License

[MIT](./LICENSE)
