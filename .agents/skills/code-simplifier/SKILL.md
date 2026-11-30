---
name: code-simplifier
description: Simplifies and refines code for maximum clarity, readability, and flat control flow while strictly preserving exact functionality and passing tests. Use when code is working but is harder to read, deeply nested, over-engineered, or accumulated unnecessary complexity.
license: MIT
---

# Code Simplifier

> Inspired by the Claude Code `/simplify` command and Addy Osmani's agent skills.

## Overview

Simplify code by eliminating unnecessary complexity, reducing cognitive load, and flattening control flow while strictly preserving 100% of functional behavior. 

**The Simplicity Test:**
*"Will a new team member understand this code faster and maintain it with less friction than the original?"*

---

## When to Use

- Immediately after implementing a feature or bug fix once all tests pass
- When refactoring code written quickly under pressure
- When encountering deeply nested loops, nested `if/else` ladders, or dense ternary chains
- When reviewing a diff that feels heavier or more abstract than necessary
- When code contains single-use helper classes, verbose wrappers, or premature generalizations

**When NOT to use:**
- Code has failing tests (fix bugs first; simplify only working code)
- You do not fully understand what the existing code does
- Code is on a validated micro-optimized hot path where the simpler version is measurably slower
- Throwaway experimental code scheduled for deletion

---

## The Core Principles

```
1. Preserve Behavior Exactly  → Identical outputs, identical errors, zero test regressions
2. Clarity Over Cleverness    → Explicit, readable logic beats dense, cryptic one-liners
3. Flatten Control Flow       → Guard clauses & early returns eliminate deep nesting
4. Delete Accidental Bloat    → Inline single-use abstractions; remove useless pass-throughs
5. Clean Up Dead Weight       → Eliminate unused imports, orphan variables, and stale comments
```

### 1. Preserve Behavior Exactly
Never change *what* the code does — only *how cleanly* it is expressed:
- Same outputs for all inputs
- Same error types, codes, and exception boundaries
- Same side-effect order and concurrency semantics
- **All existing tests must remain green without modification.**

### 2. Clarity Over Cleverness
Avoid hyper-compact tricks that require mental parsing:
- **No nested ternary operators:** Replace with guard clauses, `switch`, or clear dictionaries/maps.
- **No dense chained reductions:** Break convoluted multi-step functional chains into legible steps if readability suffers.
- **Meaningful names:** Replace cryptic shorthands (`x`, `tmp`, `fn`) with domain terms.

### 3. Flatten Control Flow (Early Returns)
Convert pyramid code into a linear reading flow:

```typescript
// ❌ UNCLEAR: Deep pyramid nesting
function processOrder(order: Order, user: User): boolean {
  if (user.isActive) {
    if (order.total > 0) {
      if (paymentService.canCharge(user, order.total)) {
        return paymentService.charge(user, order.total);
      } else {
        return false;
      }
    } else {
      return false;
    }
  } else {
    return false;
  }
}

// ✅ CLEAR: Flat guard clauses
function processOrder(order: Order, user: User): boolean {
  if (!user.isActive) return false;
  if (order.total <= 0) return false;
  if (!paymentService.canCharge(user, order.total)) return false;

  return paymentService.charge(user, order.total);
}
```

### 4. Delete Accidental Abstraction
- If an interface has only one implementation and no polymorphism is planned, delete the interface overhead.
- If a helper function is called only once from one place and is under 5 lines, keep it inline.
- If a wrapper class merely forwards arguments to another method, remove the wrapper.

---

## The 4-Step Simplification Workflow

1. **Verify Baseline:** Run the test suite or linter before touching anything. Confirm green.
2. **Identify Complexity:** Look for nesting > 2 levels, functions > 30 lines, repetitive branching, and unused variables.
3. **Refactor Incrementally:** Apply one structural simplification at a time.
4. **Verify Invariant:** Re-run test commands after each change to guarantee zero behavioral regressions.

---

## Common Simplification Patterns

| Smell | Structural Remedy |
| :--- | :--- |
| **Nested Ternary** | Use early returns or a lookup table / map. |
| **Boolean Redundancy** | Replace `if (val === true) return true; else return false;` with `return Boolean(val);`. |
| **Redundant Type Assertions** | Let type inference work where obvious; tighten source types at boundaries. |
| **Scattered State Mutation** | Consolidate related variable mutations into a single cohesive assignment or pure function. |
| **Temporary Variables** | Inline single-use variables that merely hold intermediate values without adding explanatory naming. |

---

## Red Flags During Simplification

- **STOP** if you find yourself modifying test expectations to make simplified code pass.
- **STOP** if the diff is growing larger instead of smaller and cleaner.
- **STOP** if performance on hot loops degrades noticeably.
- **STOP** if a team member would need to re-read the function 3 times to understand a "clever" one-liner.
