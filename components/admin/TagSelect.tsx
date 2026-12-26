"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";

/**
 * Pick several values. Ones already used elsewhere are offered, and a new one
 * can be typed in.
 */
export function TagSelect({
  label,
  value,
  onChange,
  suggestions,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const typed = query.trim();
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const chosen = (tag: string) => value.some((v) => same(v, tag));
  const options = suggestions.filter(
    (s) => !chosen(s) && s.toLowerCase().includes(typed.toLowerCase())
  );
  const canCreate = typed && !chosen(typed) && !suggestions.some((s) => same(s, typed));

  const add = (tag: string) => {
    // An existing spelling wins over the one just typed.
    const known = suggestions.find((s) => same(s, tag)) ?? tag;
    if (known && !chosen(known)) onChange([...value, known]);
    setQuery("");
  };

  return (
    <div
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <span className="block text-xs font-semibold mb-1">{label}</span>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <li key={tag} className="flex items-center gap-1 rounded-lg bg-secondary/12 pl-2.5 pr-1 py-1 text-xs font-semibold text-secondary">
              {tag}
              <button type="button" aria-label={`Remove ${tag}`} className="rounded p-0.5 hover:bg-secondary hover:text-white cursor-pointer" onClick={() => onChange(value.filter((v) => v !== tag))}>
                <X className="w-3 h-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        aria-label={label}
        value={query}
        placeholder="Type to search or add, then press Enter"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (typed) add(typed);
          } else if (e.key === "Escape") {
            setOpen(false);
          } else if (e.key === "Backspace" && !query && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
      />
      {open && (canCreate || options.length > 0) && (
        <div className="mt-1 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-soft">
          {canCreate && (
            <button type="button" onClick={() => add(typed)} className="flex items-center gap-1 rounded-lg border border-dashed border-secondary px-2.5 py-1 text-xs font-semibold text-secondary cursor-pointer">
              <Plus className="w-3 h-3" />
              Create “{typed}”
            </button>
          )}
          {options.map((option) => (
            <button key={option} type="button" onClick={() => add(option)} className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium hover:border-secondary hover:text-secondary cursor-pointer">
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
