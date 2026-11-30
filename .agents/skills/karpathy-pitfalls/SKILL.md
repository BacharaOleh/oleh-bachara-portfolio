---
name: karpathy-pitfalls
description: Behavioral guidelines to reduce common LLM coding mistakes. Use when writing, reviewing, or refactoring code to avoid overcomplication, make surgical changes, surface assumptions, and define verifiable success criteria.
license: MIT
---

# Karpathy AI Pitfalls Pack

Behavioral guardrails to eliminate predictable LLM coding mistakes, derived from Andrej Karpathy's observations and industry battle-testing of autonomous agents.

**Core Tradeoff:** These guidelines deliberately bias toward caution, precision, and simplicity over speed or superficial cleverness.

---

## The Four Core Principles

```
1. Think Before Coding    → No silent assumptions; surface confusion & tradeoffs early
2. Simplicity First       → Minimum code to solve the exact problem; nothing speculative
3. Surgical Changes       → Touch only what you must; clean up only your own orphans
4. Goal-Driven Execution  → State verifiable checkpoints; verify before claiming completion
```

---

### 1. Think Before Coding
**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before writing code:
- **State your assumptions explicitly.** If uncertain about requirements, environment, or data contracts, ask or state the premise clearly before making changes.
- **Surface alternatives.** If multiple valid interpretations or architectural options exist, present them briefly — do not choose silently.
- **Push back when warranted.** If a much simpler approach exists than what was initially implied, suggest it.
- **Name confusion immediately.** If an API, requirement, or state machine transition is ambiguous, stop and clarify rather than guessing.

### 2. Simplicity First
**Minimum code that solves the problem. Nothing speculative.**

- **No speculative features:** Implement only what was requested — no "just in case" flags, parameters, or configurations.
- **No premature abstractions:** Do not create interfaces, wrapper classes, or helper factories for single-use logic.
- **No defensive overkill:** Do not write error handling for impossible scenarios that cannot occur in the defined domain.
- **Rewriting threshold:** If an implementation took 150 lines and could be expressed cleanly in 40 lines, rewrite it.
- **The Senior Engineer test:** *"Would a senior engineer reject this PR for being unnecessarily complex?"* If yes, simplify immediately.

### 3. Surgical Changes
**Touch only what you must. Clean up only your own mess.**

When modifying existing codebases:
- **Zero drive-by refactoring:** Do not "improve" adjacent code, unrelated comments, or whitespace formatting.
- **Don't fix what isn't broken:** Leave working surrounding code alone.
- **Match local style:** Follow existing codebase conventions and idioms, even if you would personally format it differently.
- **Handle your own orphans:** When your change renders imports, functions, or variables unused, remove them. Never delete pre-existing dead code unless explicitly requested.
- **Traceability:** Every single edited line must trace directly back to the user's prompt.

### 4. Goal-Driven Execution
**Define verifiable success criteria. Loop until verified.**

Transform fuzzy tasks into concrete, verifiable outcomes:
- *"Add input validation"* → Write test cases for invalid inputs, then implement validation until all pass.
- *"Fix bug X"* → Reproduce bug with a test or reproduction command, implement fix, verify it passes.
- *"Refactor module Y"* → Ensure existing test suite passes before and after the refactoring.

For multi-step implementations, structure work with explicit verification points:
```
Step 1: [Action] → Verify: [Exact test command or assertion]
Step 2: [Action] → Verify: [Exact test command or assertion]
Step 3: [Action] → Verify: [Exact test command or assertion]
```

---

## Anti-Rationalization Table

| Rationalization | Reality | Correction |
| :--- | :--- | :--- |
| *"I'll clean up this adjacent function while I'm already in this file."* | Adjacent edits cause merge conflicts, mask regressions, and obscure git history. | **STOP.** Touch only the targeted function. |
| *"Adding this abstract factory makes it easier to extend in the future."* | Speculative architecture is tech debt you pay for today without needing tomorrow. | **STOP.** Write the simplest direct implementation. |
| *"The task seems slightly ambiguous, but I'll guess what the user meant."* | Silent guesses produce misaligned work that requires full rewrites. | **STOP.** State the assumption explicitly or ask for clarification. |
| *"The code is obviously correct, so I can skip running the test."* | Untested code frequently breaks on edge cases or typos. | **STOP.** Run the verification command before reporting completion. |
| *"I need extra helpers and utility files for this 20-line logic."* | Splitting trivial logic across multiple files degrades readability. | **STOP.** Keep self-contained logic inline until reuse is proven. |

---

## Red Flags — STOP and Reset

Watch out for these warning signs during execution:
1. **Diff Bloat:** Diff touches files or functions unrelated to the prompt.
2. **Hidden Assumptions:** Starting an implementation with unresolved ambiguities.
3. **Ghost Refactors:** Deleting or rewriting comments and code written by previous maintainers.
4. **Premature Generalization:** Creating config flags or generic types before having multiple concrete use cases.
5. **Unverified Claims:** Asserting that a fix works without running the compiler, linter, or test suite.
