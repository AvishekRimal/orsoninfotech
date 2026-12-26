"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Code, Italic, Link2, List, ListOrdered, RemoveFormatting } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sanitizeHtml } from "@/lib/html";

const TOOLS = [
  { name: "Heading", content: "H2", command: "formatBlock", argument: "h2" },
  { name: "Subheading", content: "H3", command: "formatBlock", argument: "h3" },
  { name: "Paragraph", content: "P", command: "formatBlock", argument: "p" },
  { name: "Bold", content: <Bold />, command: "bold" },
  { name: "Italic", content: <Italic />, command: "italic" },
  { name: "Bulleted list", content: <List />, command: "insertUnorderedList" },
  { name: "Numbered list", content: <ListOrdered />, command: "insertOrderedList" },
  { name: "Link", content: <Link2 />, command: "createLink" },
  { name: "Clear formatting", content: <RemoveFormatting />, command: "removeFormat" },
];

/** A small HTML editor: headings, emphasis, lists and links within the site. */
export function RichTextEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
}) {
  const area = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);

  // Fill the box when the value changes from outside, never while typing in it.
  useEffect(() => {
    const element = area.current;
    if (!element || document.activeElement === element) return;
    const safe = sanitizeHtml(value);
    if (element.innerHTML !== safe) element.innerHTML = safe;
  }, [value, source]);

  const run = (command: string, argument?: string) => {
    area.current?.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand(command, false, argument);
    onChange(area.current?.innerHTML ?? "");
  };

  const apply = (command: string, argument?: string) => {
    if (command === "createLink") {
      argument = window.prompt("Link to a page on this site, for example /contact") ?? "";
      if (!argument) return;
    }
    run(command, argument);
  };

  return (
    <div>
      <span className="block text-xs font-semibold mb-1">{label}</span>
      <div className="rounded-lg border border-input bg-background overflow-hidden">
        <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap gap-1 border-b border-input bg-muted/40 p-1.5">
          {TOOLS.map((tool) => (
            <Button
              key={tool.name}
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-xs"
              title={tool.name}
              aria-label={tool.name}
              disabled={source}
              // Keep the text selection while the button is pressed.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => apply(tool.command, tool.argument)}
            >
              {tool.content}
            </Button>
          ))}
          <Button
            type="button"
            variant={source ? "soft" : "ghost"}
            size="sm"
            className="ml-auto h-8"
            aria-pressed={source}
            onClick={() => setSource(!source)}
          >
            <Code />
            HTML
          </Button>
        </div>
        {source ? (
          <Textarea rows={10} aria-label={`${label} HTML`} className="border-0 rounded-none font-mono text-xs" value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <div
            ref={area}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            contentEditable
            suppressContentEditableWarning
            className="rich-text min-h-[180px] max-h-[420px] overflow-y-auto px-3 py-2 text-sm focus:outline-none"
            onInput={(e) => onChange(e.currentTarget.innerHTML)}
            // Pasted pages bring their styling with them; take the words only.
            onPaste={(e) => {
              e.preventDefault();
              document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
            }}
          />
        )}
      </div>
    </div>
  );
}
