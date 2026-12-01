"use client";

import { useId } from "react";

import type { FormRange } from "@/features/hours/schemas";
import { cn } from "@/lib/utils";

import type { RangeErrors } from "../schemas";

/**
 * El horario de un día (uno solo, Prompt 19): "Abre" y "Cierra" con el selector de hora del
 * sistema (cómodo en el celular) y «Cierra al día siguiente» para los horarios de noche.
 * `errorPrefix` es el comienzo de las claves de error (`<prefix>.<i>.<campo>`).
 */
export function RangeFields({
  ranges,
  onChange,
  errors,
  errorPrefix,
  context,
  disabled = false,
}: {
  ranges: FormRange[];
  onChange: (ranges: FormRange[]) => void;
  errors: RangeErrors;
  errorPrefix: string;
  /** Para los lectores de pantalla: "Lunes". */
  context: string;
  disabled?: boolean;
}) {
  const baseId = useId();

  const update = (index: number, patch: Partial<FormRange>) =>
    onChange(ranges.map((range, i) => (i === index ? { ...range, ...patch } : range)));

  return (
    <div className="flex flex-col gap-3">
      {ranges.map((range, index) => {
        const key = (field: string) => `${errorPrefix}.${index}.${field}`;
        const messages = [errors[key("open")], errors[key("close")], errors[key("nextDay")]].filter(
          (m): m is string => Boolean(m),
        );
        const errorId = `${baseId}-${index}-error`;
        const describedBy = messages.length ? errorId : undefined;
        const ids = {
          open: `${baseId}-${index}-open`,
          close: `${baseId}-${index}-close`,
          nextDay: `${baseId}-${index}-next`,
        };

        return (
          <fieldset
            key={index}
            className={cn(
              "rounded-2xl border bg-background p-3 sm:p-4",
              messages.length ? "border-destructive/60" : "border-caramel/25",
            )}
          >
            <legend className="sr-only">
              {context}, {ranges.length > 1 ? `horario ${index + 1}` : "horario"}
            </legend>

            <div className="grid grid-cols-2 gap-3">
              <TimeInput
                id={ids.open}
                label="Abre"
                value={range.open}
                invalid={Boolean(errors[key("open")])}
                describedBy={describedBy}
                disabled={disabled}
                onChange={(open) => update(index, { open })}
              />
              <TimeInput
                id={ids.close}
                label="Cierra"
                value={range.close}
                invalid={Boolean(errors[key("close")])}
                describedBy={describedBy}
                disabled={disabled}
                onChange={(close) => update(index, { close })}
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <label
                htmlFor={ids.nextDay}
                className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 text-[0.95rem]"
              >
                <input
                  id={ids.nextDay}
                  type="checkbox"
                  checked={range.nextDay}
                  disabled={disabled}
                  aria-invalid={Boolean(errors[key("nextDay")]) || undefined}
                  aria-describedby={describedBy}
                  onChange={(event) => update(index, { nextDay: event.target.checked })}
                  className="size-5 shrink-0 cursor-pointer rounded accent-olive"
                />
                <span>
                  Cierra al día siguiente{" "}
                  <span className="text-muted-foreground">(después de las 00:00)</span>
                </span>
              </label>
            </div>

            {messages.length > 0 && (
              <ul id={errorId} className="mt-1 flex flex-col gap-1 text-sm text-destructive">
                {[...new Set(messages)].map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

function TimeInput({
  id,
  label,
  value,
  invalid,
  describedBy,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  invalid: boolean;
  describedBy?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="time"
        step={300}
        required
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full min-w-0 rounded-xl border border-input bg-card px-3 text-base tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
      />
    </div>
  );
}
