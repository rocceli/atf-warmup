import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { z } from "zod";
import { Input } from "@/components/ui/input";

type Props = {
  initial: string;
  label: string;
  schema: z.ZodType<string>;
  maxLength: number;
  onSave: (value: string) => void;
  onDone: () => void;
};

/** Text input that saves on Enter/blur and cancels on Escape. */
export function InlineEdit({ initial, label, schema, maxLength, onSave, onDone }: Props) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  function commit() {
    if (finished.current) return;
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid value");
      return;
    }
    finished.current = true;
    if (parsed.data !== initial) onSave(parsed.data);
    onDone();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      finished.current = true;
      onDone();
    }
  }

  return (
    <div className="min-w-0 flex-1">
      <Input
        ref={ref}
        aria-label={label}
        className="h-11"
        value={value}
        maxLength={maxLength}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        onKeyDown={onKeyDown}
        onBlur={commit}
        aria-invalid={!!error}
      />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
