"use client";

import type { MouseEvent } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  PiArrowCounterClockwise,
  PiArrowClockwise,
  PiListBullets,
  PiListNumbers,
  PiQuotes,
  PiTextB,
  PiTextHTwo,
  PiTextItalic,
  PiTextT,
} from "react-icons/pi";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BlogRichTextEditorProps = {
  /** HTML stored in BlogPost.content (legacy plain text is converted by the form before it gets here). */
  value: string;
  onChange: (html: string) => void;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Tiptap rich-text editor for blog bodies. Output is HTML (via
 * `editor.getHTML()` on every change) so it stores directly in the
 * existing `BlogPost.content` text column — no schema change.
 * The initial `value` is captured once on mount; the parent form only
 * mounts this after its initial data is known (edit page waits for the
 * post), so controlled re-syncing would only fight the cursor.
 */
export function BlogRichTextEditor({
  value,
  onChange,
  id,
  invalid,
  describedBy,
}: BlogRichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2] } })],
    content: value,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        "aria-label": "Article content",
        ...(invalid ? { "aria-invalid": "true" } : {}),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        class: "min-h-64 px-4 py-3 outline-none",
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML());
    },
  });

  // Keep the current text selection when a toolbar button is pressed,
  // otherwise clicking the button moves focus out of the editor first.
  const keepSelection = (event: MouseEvent) => {
    event.preventDefault();
  };

  if (!editor) {
    return (
      <div
        className="min-h-64 rounded-b-xl border border-input bg-background px-4 py-3 text-sm text-muted-foreground"
        aria-hidden="true"
      >
        Loading editor…
      </div>
    );
  }

  const toggleButtonProps = (active: boolean) => ({
    type: "button" as const,
    variant: active ? ("secondary" as const) : ("ghost" as const),
    size: "icon-sm" as const,
    onMouseDown: keepSelection,
  });

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        invalid && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
      )}
    >
      <div
        className="flex flex-wrap items-center gap-1 border-b border-input bg-muted/40 px-2 py-1.5"
        role="toolbar"
        aria-label="Text formatting"
      >
        <Button
          {...toggleButtonProps(editor.isActive("bold"))}
          aria-label="Bold"
          aria-pressed={editor.isActive("bold")}
          disabled={!editor.can().toggleBold()}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <PiTextB aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(editor.isActive("italic"))}
          aria-label="Italic"
          aria-pressed={editor.isActive("italic")}
          disabled={!editor.can().toggleItalic()}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <PiTextItalic aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(editor.isActive("heading", { level: 2 }))}
          aria-label="Heading 2"
          aria-pressed={editor.isActive("heading", { level: 2 })}
          disabled={!editor.can().toggleHeading({ level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <PiTextHTwo aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(
            editor.isActive("paragraph") &&
              !editor.isActive("heading") &&
              !editor.isActive("blockquote") &&
              !editor.isActive("bulletList") &&
              !editor.isActive("orderedList"),
          )}
          aria-label="Paragraph"
          aria-pressed={
            editor.isActive("paragraph") &&
            !editor.isActive("heading") &&
            !editor.isActive("blockquote") &&
            !editor.isActive("bulletList") &&
            !editor.isActive("orderedList")
          }
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <PiTextT aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(editor.isActive("bulletList"))}
          aria-label="Bullet list"
          aria-pressed={editor.isActive("bulletList")}
          disabled={!editor.can().toggleBulletList()}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <PiListBullets aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(editor.isActive("orderedList"))}
          aria-label="Ordered list"
          aria-pressed={editor.isActive("orderedList")}
          disabled={!editor.can().toggleOrderedList()}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <PiListNumbers aria-hidden="true" />
        </Button>
        <Button
          {...toggleButtonProps(editor.isActive("blockquote"))}
          aria-label="Blockquote"
          aria-pressed={editor.isActive("blockquote")}
          disabled={!editor.can().toggleBlockquote()}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <PiQuotes aria-hidden="true" />
        </Button>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        {/*
          No `can()` disabling here: `editor.can().undo()` stays false even
          with history (the can-check runs without the history plugin
          state), and `setParagraph()` above is likewise a no-op rather
          than unavailable in a paragraph. The commands themselves
          no-op safely when there is nothing to undo/redo.
        */}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Undo"
          onMouseDown={keepSelection}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <PiArrowCounterClockwise aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Redo"
          onMouseDown={keepSelection}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <PiArrowClockwise aria-hidden="true" />
        </Button>
      </div>

      <div className="blog-article-content">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
