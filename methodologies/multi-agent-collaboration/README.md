# 多 Agent 协作方法论

> 多个 AI Agent 在同一个中大型仓库并行开发时，怎么分工、怎么合并、怎么交接。

**适用**：3 周以上、基于开源框架二次开发、由 2 个以上 Agent 并行推进的中大型项目。
**不适用**：一次性脚本、原型 Demo、纯调研任务——这些场景单 Agent 更快更省。

---

## 一句话结论

**并行开发的上限由「写耦合度」决定，不由 Agent 数量决定。**

方法论的全部工作，是在分发任务之前人为把写耦合度降下来。降不下来的部分，就不要并行。加 Agent 不能降低耦合度，只会把耦合度暴露成合并冲突。

---

## 文件说明

| 文件 | 用途 |
|---|---|
| [`METHODOLOGY.md`](./METHODOLOGY.md) | **完整方法论**。判断标准、五条规则、开源框架特殊风险、角色与并行度、任务分解、集成列车、证据、交接、度量、反模式速查、参考依据 |
| [`SKILL.md`](./SKILL.md) | Agent Skill 格式（带 YAML frontmatter 与触发条件），可直接放进 Cursor / Claude Code 的 skills 目录 |
| [`templates/AGENTS.template.md`](./templates/AGENTS.template.md) | 协作宪法。复制到**目标仓库根目录并重命名为 `AGENTS.md`**，所有 Agent 开工前必读 |
| [`templates/write-boundary-matrix.md`](./templates/write-boundary-matrix.md) | 写边界矩阵：争用资产属主表 + Agent 分工表 + 集成列车。Day 0 必产出 |
| [`templates/contract-freeze-list.md`](./templates/contract-freeze-list.md) | 契约冻结清单：基线状态检查 + 冻结件登记 + 变更流程 |
| [`templates/handoff.md`](./templates/handoff.md) | 交接说明：会话中断时的强制交付物，危险状态排第一 |
| [`templates/maturity-self-assessment.md`](./templates/maturity-self-assessment.md) | 成熟度自评：20 项打分表，每两周一次 |

---

## 怎么用

### 新项目开工（Day 0，分发任务之前）

```text
1. 读 METHODOLOGY.md 第一章 → 判断该不该上多 Agent，并接受成本预期
2. 把主干准备成可执行的基线状态并提交   → templates/contract-freeze-list.md 第零节
3. 冻结契约                              → templates/contract-freeze-list.md
4. 划写边界，指定属主，标出受限文件      → templates/write-boundary-matrix.md
5. 把协作宪法放进目标仓库根目录          → templates/AGENTS.template.md
6. 建最小门禁：能跑、能测、能一键复跑
7. 定角色与并行度：2～3 个编码 Agent + 1 个门禁 Agent
8. 排集成列车顺序
```

**第 2 步到第 5 步没做完，不要分发任务。**这四步大约占一天，省掉它们的代价通常是一周的返工。

### 项目进行中

| 时机 | 做什么 |
|---|---|
| 每个批次开始 | 确认写边界、停止条件、证据义务 |
| 每次合并 | 走 METHODOLOGY.md 6.2 的前置条件清单；冲突由产生方解决；合并后立即广播 |
| 每次会话结束 | 确保仓库处于「可离开状态」，更新交接文档 |
| 每两周 | 做一次成熟度自评，只改最低分的那一项 |

### 已经乱了怎么止血

```text
1. 停止开新分支
2. 把活跃分支压到 3 个以内，先合存量
3. 补写边界矩阵，把重叠的写边界拆开
4. 冻结契约（哪怕是事后追认现状）
5. 补最小门禁，让主干重新变绿
6. 再恢复并行
```

出现下面任意一条，直接退回单 Agent 串行：

- 连续两次合并都要集成人亲自解冲突
- 同一个冻结件一周内被改两次以上
- 主干连续 24 小时不绿

---

## 五条不可违背的规则

1. **单写者** — 任一文件同一时刻只有一个 Agent 可写
2. **契约先冻结** — 主干先具备可执行基线，接口和数据结构先冻结，再分发
3. **开发并行，集成串行** — 活跃分支 ≤ 3，合并顺序由集成人排定
4. **证据即验收** — Agent 的自述不算数，可复跑的命令和产物才算
5. **不可逆动作需人签字** — 删除、强推、动生产数据、加依赖，只能提议

详细展开与「违反的样子」见 [`METHODOLOGY.md` 第二章](./METHODOLOGY.md#二五条不可违背的规则)。

---

## 维护

| 项 | 值 |
|---|---|
| 版本 | v1.0 |
| 更新日期 | 2026-08-17 |
| 维护方式 | 每个项目收尾后回填一次：哪条规则救了你，哪条规则形同虚设，哪个反模式该新增 |

方法论的价值来自迭代。**项目结束时如果一条都没改，通常说明没认真用。**
