"use client";
import { useActionState } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { saveWorkspaceSettings } from "./actions";

type Values = { name: string; currency: string; timezone: string; locale: string };
type Option = { value: string; label: string };
type Options = { currencies: Option[]; timezones: Option[]; locales: Option[] };

// Dropdowns instead of free text (MM-P3-02): only valid codes can be chosen. The server still checks them.
function Select({ name, value, options, disabled }: { name: string; value: string; options: Option[]; disabled: boolean }) {
  return (
    <select name={name} defaultValue={value} disabled={disabled} required
      className="h-10 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm shadow-[var(--shadow-sm)] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:opacity-60">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function WorkspaceSettingsForm({ slug, values, options, disabled }: { slug: string; values: Values; options: Options; disabled: boolean }) {
  const [state, action, pending] = useActionState(saveWorkspaceSettings.bind(null, slug), null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {state?.error && <div className="sm:col-span-2"><Alert>{state.error}</Alert></div>}
      {state?.ok && <div className="sm:col-span-2"><Alert tone="success">Saved.</Alert></div>}
      <div className="sm:col-span-2"><Field label="Name"><Input name="name" defaultValue={values.name} disabled={disabled} required /></Field></div>
      <Field label="Currency"><Select name="currency" value={values.currency} options={options.currencies} disabled={disabled} /></Field>
      <Field label="Time zone"><Select name="timezone" value={values.timezone} options={options.timezones} disabled={disabled} /></Field>
      <Field label="Language and number format" hint="How dates, numbers and money are written"><Select name="locale" value={values.locale} options={options.locales} disabled={disabled} /></Field>
      {!disabled && <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button></div>}
    </form>
  );
}
