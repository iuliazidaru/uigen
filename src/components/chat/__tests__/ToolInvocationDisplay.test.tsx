import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import {
  ToolInvocationDisplay,
  getToolLabel,
} from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

// ---------------------------------------------------------------------------
// getToolLabel — pure function tests (no rendering needed)
// ---------------------------------------------------------------------------

test("getToolLabel: str_replace_editor create", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })
  ).toBe("Creating App.jsx");
});

test("getToolLabel: str_replace_editor str_replace", () => {
  expect(
    getToolLabel("str_replace_editor", {
      command: "str_replace",
      path: "/src/Card.jsx",
    })
  ).toBe("Editing Card.jsx");
});

test("getToolLabel: str_replace_editor insert", () => {
  expect(
    getToolLabel("str_replace_editor", {
      command: "insert",
      path: "/components/Button.tsx",
    })
  ).toBe("Editing Button.tsx");
});

test("getToolLabel: str_replace_editor view", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })
  ).toBe("Viewing App.jsx");
});

test("getToolLabel: str_replace_editor undo_edit", () => {
  expect(
    getToolLabel("str_replace_editor", {
      command: "undo_edit",
      path: "/App.jsx",
    })
  ).toBe("Undoing edit in App.jsx");
});

test("getToolLabel: str_replace_editor unknown command falls back to Editing", () => {
  expect(
    getToolLabel("str_replace_editor", {
      command: "unknown_cmd",
      path: "/App.jsx",
    })
  ).toBe("Editing App.jsx");
});

test("getToolLabel: file_manager rename", () => {
  expect(
    getToolLabel("file_manager", {
      command: "rename",
      path: "/App.jsx",
      new_path: "/NewApp.jsx",
    })
  ).toBe("Renaming App.jsx to NewApp.jsx");
});

test("getToolLabel: file_manager delete", () => {
  expect(
    getToolLabel("file_manager", { command: "delete", path: "/App.jsx" })
  ).toBe("Deleting App.jsx");
});

test("getToolLabel: unknown tool name returns tool name as-is", () => {
  expect(getToolLabel("some_other_tool", { command: "do_thing" })).toBe(
    "some_other_tool"
  );
});

test("getToolLabel: extracts filename from nested path", () => {
  expect(
    getToolLabel("str_replace_editor", {
      command: "create",
      path: "/src/components/ui/Button.tsx",
    })
  ).toBe("Creating Button.tsx");
});

// ---------------------------------------------------------------------------
// ToolInvocationDisplay — component render tests
// ---------------------------------------------------------------------------

test("shows spinner when state is 'call'", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "call",
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
      }}
    />
  );
  expect(screen.getByTestId("status-loading")).toBeDefined();
  expect(() => screen.getByTestId("status-done")).toThrow();
});

test("shows green dot when state is 'result' with a result", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "result",
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        result: "ok",
      }}
    />
  );
  expect(screen.getByTestId("status-done")).toBeDefined();
  expect(() => screen.getByTestId("status-loading")).toThrow();
});

test("shows spinner when state is 'result' but result is falsy", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "result",
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        result: null,
      }}
    />
  );
  expect(screen.getByTestId("status-loading")).toBeDefined();
});

test("displays user-friendly label for create command", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "call",
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
      }}
    />
  );
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("displays user-friendly label for str_replace command", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "result",
        toolCallId: "2",
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/Card.jsx" },
        result: "ok",
      }}
    />
  );
  expect(screen.getByText("Editing Card.jsx")).toBeDefined();
});

test("displays user-friendly label for file_manager rename", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "call",
        toolCallId: "3",
        toolName: "file_manager",
        args: { command: "rename", path: "/Old.jsx", new_path: "/New.jsx" },
      }}
    />
  );
  expect(screen.getByText("Renaming Old.jsx to New.jsx")).toBeDefined();
});

test("displays user-friendly label for file_manager delete", () => {
  render(
    <ToolInvocationDisplay
      tool={{
        state: "call",
        toolCallId: "4",
        toolName: "file_manager",
        args: { command: "delete", path: "/Unused.jsx" },
      }}
    />
  );
  expect(screen.getByText("Deleting Unused.jsx")).toBeDefined();
});
