# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

# 🤖 Agentic Development

This project is built with an **AI-first** philosophy. The AI Assistant (Antigravity) is a proactive collaborator responsible for maintaining architectural integrity and ensuring high code quality through "AI-friendly" patterns.

## 🏗️ AI-Friendly Architecture

To ensure clarity and maintainability for both humans and AI agents, we follow these core patterns:

1.  **Modular AI Logic**: Tactical calculations and scoring are extracted into pure utilities (e.g., `src/utils/aiUtils.js`), decoupled from React state and hooks.
2.  **Semantic Testing (DSL)**: Feature tests use a Domain Specific Language (see `src/test/utils/testHelpers.js`) to abstract away internal state manipulation, focusing on high-level behaviors.
3.  **Self-Documenting Schemas**: We use comprehensive **JSDoc** to define game state and unit structures, providing clear context for LLM reasoning.
4.  **AI-Driven Planning**: Every major change starts with an `implementation_plan.md` reviewed by the collaborator.
5.  **Proactive Verification**: The Assistant automatically runs tests, builds, and linting to ensure no regressions.

## 🚀 Getting Started for Agents

- [Agentic Lifecycle](file:///.agent/workflows/agentic-lifecycle.md): Standard workflow for all tasks.
- [AI Utilities](file:///src/utils/aiUtils.js): Core tactical logic and scoring.
- [Test Helpers](file:///src/test/utils/testHelpers.js): DSL for BDD feature testing.
- [Core Dev Skills](file:///.agent/skills/core-dev/SKILL.md): Behavioral guidelines for the Assistant.
