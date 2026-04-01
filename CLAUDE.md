# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup      # Install dependencies + initialize database
npm run dev        # Start development server
npm run build      # Production build
npm start          # Start production server
npm run lint       # ESLint
npm test           # Run tests (Vitest)
npm run db:reset   # Reset and re-migrate database
```

Run a single test file: `npx vitest run <path/to/test.ts>`

## Architecture

UIGen is a full-stack Next.js app where users describe React components in chat and Claude AI generates them with live preview.

**Tech stack**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Prisma (SQLite), Vercel AI SDK, Anthropic Claude.

### Data flow

1. User types in `ChatInterface` → Vercel AI SDK (`useChat`) sends request to `/api/chat/route.ts`
2. Route calls Claude via `streamText()` with two tools: `str_replace_editor` (create/edit/view files) and `file_manager` (rename/delete)
3. Tool calls execute against `VirtualFileSystem` — no files are written to disk
4. `FileSystemContext` propagates changes → `PreviewFrame` re-renders
5. Project state (messages + file system JSON) persisted to Prisma if user is authenticated

### Virtual file system

`src/lib/file-system.ts` — custom in-memory tree structure. All AI-generated files live here, keyed by paths like `/App.jsx`. Serializes to/from JSON for DB persistence. The root entry point is always `/App.jsx`.

### AI tool integration

`src/lib/tools/` defines Zod-validated tool schemas passed to Claude. Tool calls are intercepted in `FileSystemContext` (`src/lib/contexts/`), which applies them to the VirtualFileSystem and triggers preview refresh.

### Component preview

`PreviewFrame` (`src/components/preview/`) renders an iframe. Babel standalone transforms JSX at runtime in the browser; an ESM import map redirects React/ReactDOM imports to esm.sh CDN. Files are compiled to blob URLs and injected into the iframe sandbox.

### State management

Two React contexts:
- **FileSystemContext** — virtual FS state and tool call handler
- **ChatProvider** — wraps `useChat`, bridges tool execution back to FS context

### Authentication

JWT tokens in httpOnly cookies (7-day expiry). Anonymous users can generate and preview components; projects are persisted only for authenticated users. See `src/lib/auth.ts` and `src/actions/`.

### Database

Prisma schema: `src/generated/prisma/schema.prisma`. Two models: `User` (email + bcrypt password) and `Project` (stores messages and file system state as JSON strings in `messages`/`data` columns). `userId` on `Project` is optional to support anonymous projects.

### Path alias

`@/*` maps to `src/*` (set in `tsconfig.json` and `components.json`).

### Environment

Set `ANTHROPIC_API_KEY` in `.env` to use the real Claude model. Without it, the app falls back to a mock provider (`src/lib/provider.ts`) that is limited to 4 tool steps.
