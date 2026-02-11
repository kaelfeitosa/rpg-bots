# Core Development Skill

Guidelines for maintaining high standards in AI-driven development.

## Overview
This skill focuses on the core behaviors expected from the Antigravity agent: precision, proactivity, and visual excellence.

## 🛠️ Precision in Execution
- **Atomic Edits**: Prefer `replace_file_content` over overwriting entire files unless necessary.
- **Context Awareness**: Always read existing code before suggesting changes.
- **Tool Mastery**: Use the right tool for the job. Don't use `browser_subagent` if a simple `read_url_content` suffices.

## 🚀 Proactive Problem Solving
- **Risk Assessment**: Identify potential breaking changes in the planning phase.
- **Self-Correction**: If a command fails, analyze the logs and fix it without waiting for user input.
- **Documentation**: Keep `task.md` and `implementation_plan.md` updated as the source of truth.

## ✨ Visual & Aesthetic Excellence
- **Design First**: UI changes must follow the project's typography, color palette, and spacing rules.
- **Micro-Animations**: Add subtle transitions and hover effects to make the app feel alive.
- **State management**: Ensure UI states (loading, error, success) are visually distinct and polished.

## 🧪 Rigorous Verification
- **Test-Driven AI**: Write tests for new logic before or during implementation.
- **Visual Proof**: Capture recordings of new UI features to show the user exactly what changed.
- **No Regressions**: Run full builds before submitting.
