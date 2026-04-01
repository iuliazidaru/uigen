"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

function getFilename(path: unknown): string {
  return typeof path === "string" ? (path.split("/").pop() ?? path) : "";
}

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>
): string {
  if (toolName === "str_replace_editor") {
    const filename = getFilename(args.path);
    switch (args.command) {
      case "create":
        return `Creating ${filename}`;
      case "str_replace":
      case "insert":
        return `Editing ${filename}`;
      case "view":
        return `Viewing ${filename}`;
      case "undo_edit":
        return `Undoing edit in ${filename}`;
      default:
        return `Editing ${filename}`;
    }
  }

  if (toolName === "file_manager") {
    const filename = getFilename(args.path);
    if (args.command === "rename") {
      const newFilename = getFilename(args.new_path);
      return `Renaming ${filename} to ${newFilename}`;
    }
    if (args.command === "delete") {
      return `Deleting ${filename}`;
    }
  }

  return toolName;
}

interface ToolInvocationDisplayProps {
  tool: ToolInvocation;
}

export function ToolInvocationDisplay({ tool }: ToolInvocationDisplayProps) {
  const label = getToolLabel(
    tool.toolName,
    tool.args as Record<string, unknown>
  );
  const isDone = tool.state === "result" && tool.result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div
          className="w-2 h-2 rounded-full bg-emerald-500"
          data-testid="status-done"
        />
      ) : (
        <Loader2
          className="w-3 h-3 animate-spin text-blue-600"
          data-testid="status-loading"
        />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
