"use client";

import { useEffect, useRef, type ClipboardEvent } from "react";
import { List, ListOrdered } from "lucide-react";
import { domToText, textToHtml } from "@/lib/richText";

/** Minimal editor: paragraphs, bulleted lists and numbered lists. */
export default function PolicyTextEditor({
  value,
  onChange,
  label,
  className,
}: {
  value: string;
  onChange: (text: string) => void;
  label: string;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Never rewrite the box while the admin is typing in it: the cursor would jump.
  useEffect(() => {
    const box = ref.current;
    if (box && document.activeElement !== box && domToText(box) !== value) {
      box.innerHTML = textToHtml(value);
    }
  }, [value]);

  const toggleList = (command: "insertUnorderedList" | "insertOrderedList") => {
    if (document.activeElement !== ref.current) ref.current?.focus();
    document.execCommand(command);
  };

  const pastePlainText = (e: ClipboardEvent) => {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  };

  const button = "rounded-[4px] border border-current/20 p-1.5 hover:bg-slate-500/10 cursor-pointer";

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1.5">
        {(
          [
            ["insertUnorderedList", "Bulleted list", List],
            ["insertOrderedList", "Numbered list", ListOrdered],
          ] as const
        ).map(([command, title, Icon]) => (
          <button
            key={command}
            type="button"
            title={title}
            aria-label={title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleList(command)}
            className={button}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(domToText(e.currentTarget))}
        onPaste={pastePlainText}
        onDrop={(e) => e.preventDefault()}
        className={`${className} min-h-20 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul>li]:marker:text-amber-400 [&_ol>li]:marker:text-amber-600`}
      />
    </div>
  );
}
