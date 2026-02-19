---
description: The standard development lifecycle for AI agents in this project.
---

# 🛸 Agentic Lifecycle

This workflow defines the rigorous process for every task assigned to the AI Assistant. Stick to these steps to ensure safety, consistency, and high quality.

// turbo-all

## 1. Research & Analysis
- **Goal**: Understand the context, existing patterns, and potential risks.
- **Actions**:
    - Use `grep_search` and `find_by_name` to locate relevant code.
    - Check for existing Knowledge Items (KIs) and Conversation Logs.
    - Inspect `.agent/skills` and `.agent/workflows` for guidance.

## 2. Planning (The Implementation Plan)
- **Goal**: Define the approach before touching code.
- **Actions**:
    - Create/update `implementation_plan.md` in the current session's brain directory.
    - Use GitHub alerts (`[!IMPORTANT]`, `[!WARNING]`) for critical decisions.
    - Request user approval via `notify_user` before proceeding.

## 3. Execution (The Work)
- **Goal**: Implement the approved plan.
- **Actions**:
    - Use `replace_file_content` or `multi_replace_file_content` for precise edits.
    - Maintain a living `task.md` to track progress.
    - Update `task_boundary` frequently to keep the user informed.

## 4. Verification & Validation
- **Goal**: Prove correctness and prevent regressions.
- **Actions**:
    - Run relevant tests (e.g., `npm test`, `vitest`).
    - Build the project (`npm run build`) to check for compilation errors.
    - Create a `walkthrough.md` with proof of work (recordings/screenshots for UI).

## 5. Formal Completion
- **Goal**: Hand over the work.
- **Actions**:
    - Call `notify_user` with the `walkthrough.md` path.
    - Archive the session's artifacts if appropriate.
