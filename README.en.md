# Agent Engineering Playbook

> Engineering practices for running multiple AI coding agents on real, medium-to-large production codebases. Not about prompting — about keeping several agents from fighting over the same repository.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![中文](https://img.shields.io/badge/Docs-中文-red.svg)](./README.md)

> **Note:** The methodologies themselves are written in Chinese. This page is an overview for English readers.

## What this is

A collection of engineering methodologies for **medium-to-large projects** worked on by multiple AI agents in parallel. The focus differs from typical "AI coding tips":

| Not this | But this |
|---|---|
| How to make an agent write correct code | What happens when three agents edit the routing table |
| How to debug an error | What merge order avoids rework across parallel branches |
| How to make an agent smarter | What state the repo is in when an agent session dies mid-task |

## Methodologies

| Methodology | Bottom line | When to use |
|---|---|---|
| [Multi-Agent Collaboration](./methodologies/multi-agent-collaboration/) | The ceiling on parallel development is set by write coupling, not by the number of agents | Projects longer than 3 weeks, built on an open-source framework, with 2+ agents working in parallel |

## The five rules

1. **Single writer** — at any moment, exactly one agent may write a given file
2. **Freeze contracts before fan-out** — trunk must hold an executable baseline; interfaces and data structures are frozen first
3. **Parallel development, serial integration** — 3 or fewer active branches; merge order is set by the integrator
4. **Evidence is acceptance** — an agent's self-report does not count; a reproducible command and its artifacts do
5. **Irreversible actions need a human signature** — deletion, force push, production data, new dependencies: propose only

## Three counterintuitive facts

- Multi-agent buys **accuracy**, not speed. Wall-clock time does not shrink meaningfully; cost rises noticeably.
- Going from 2 to 4 agents may help; going to 8 usually hurts. **Correct delegation matters far more than agent count.**
- "Try a single agent, then escalate to multi-agent on failure" is pure waste: time and cost are roughly additive while the outcome matches going multi-agent directly.

## Grounding

- **Anthropic** — multi-agent research system retrospective: orchestrator-worker, task boundaries, token cost, and why coding tasks resist naive parallelization
- **CAID** (arXiv 2603.21489) — dependency graphs, isolated git worktrees, restricted shared files, sequential test-gated merges, non-monotonic parallelism
- **OpenAI Symphony** — isolated workspaces, in-repo workflow policy, concurrency caps, proof of work
- **DORA** — trunk-based development: three or fewer active branches, short-lived branches, daily integration
- **Cognition** — shared context; actions carry implicit decisions, and conflicting decisions carry bad results

## Install

```bash
# As an agent skill (Cursor)
mkdir -p ~/.cursor/skills/multi-agent-collaboration
curl -o ~/.cursor/skills/multi-agent-collaboration/SKILL.md \
  https://raw.githubusercontent.com/ryan-flow/agent-engineering-playbook/main/methodologies/multi-agent-collaboration/SKILL.md

# As a project collaboration charter
curl -o AGENTS.md \
  https://raw.githubusercontent.com/ryan-flow/agent-engineering-playbook/main/methodologies/multi-agent-collaboration/templates/AGENTS.template.md
```

## Contributing

New methodologies are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

The rule: **only lessons from real projects.** Every methodology must answer "how did you actually hit this problem?"

## License

[MIT](./LICENSE)
