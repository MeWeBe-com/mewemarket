import "server-only";

export type Option = { value: string; label: string };

// Languages offered for number and date formatting (MM-P3-02). A workspace's saved value is always kept in the
// list, so nothing already chosen disappears.
const LOCALES = [
  "en-GB", "en-US", "en-AU", "en-CA", "en-IE", "en-IN", "en-NZ", "en-ZA", "ar", "bn", "de-DE", "es-ES", "es-MX", "fr-FR",
  "fr-CA", "hi-IN", "id-ID", "it-IT", "ja-JP", "ko-KR", "ms-MY", "nl-NL", "pl-PL", "pt-BR", "pt-PT", "ru-RU", "sv-SE",
  "tr-TR", "ur-PK", "vi-VN", "zh-CN",
];

const withCurrent = (opts: Option[], current: string, label = current) =>
  current && !opts.some((o) => o.value === current) ? [{ value: current, label }, ...opts] : opts;

/** Currency, time zone and language choices for the workspace settings form, built from the runtime's own lists. */
export function settingsOptions(current: { currency: string; timezone: string; locale: string }) {
  const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });
  const languageNames = new Intl.DisplayNames(["en"], { type: "language" });
  const currencies = Intl.supportedValuesOf("currency")
    .map((c) => ({ value: c, label: `${c} · ${currencyNames.of(c) ?? c}` }));
  const zones = ["UTC", ...Intl.supportedValuesOf("timeZone").filter((z) => z !== "UTC")]
    .map((z) => ({ value: z, label: z.replaceAll("_", " ") }));
  const locales = LOCALES.map((l) => ({ value: l, label: `${languageNames.of(l) ?? l} (${l})` }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return {
    currencies: withCurrent(currencies, current.currency),
    timezones: withCurrent(zones, current.timezone),
    locales: withCurrent(locales, current.locale),
  };
}
