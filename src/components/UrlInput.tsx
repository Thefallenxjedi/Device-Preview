"use client";

import { cn } from "@/lib/utils";

type UrlInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  error?: string | null;
  disabled?: boolean;
};

export function UrlInput({
  value,
  onChange,
  onSubmit,
  error,
  disabled,
}: UrlInputProps) {
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label
        htmlFor="preview-url"
        className="block text-xs font-medium uppercase tracking-wide text-zinc-500"
      >
        Website URL
      </label>
      <div className="flex gap-2">
        <input
          id="preview-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="Enter a website URL..."
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "url-error" : undefined}
          className={cn(
            "min-w-0 flex-1 rounded-lg border bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition",
            "placeholder:text-zinc-400",
            "focus-visible:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/10",
            error ? "border-red-400" : "border-zinc-200 hover:border-zinc-300",
            disabled && "cursor-not-allowed opacity-60"
          )}
        />
        <button
          type="submit"
          disabled={disabled}
          className={cn(
            "shrink-0 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition",
            "hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2",
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          Preview
        </button>
      </div>
      {error ? (
        <p id="url-error" role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </form>
  );
}
