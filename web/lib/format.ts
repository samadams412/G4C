// Every event is in the San Antonio area. A fixed zone keeps server (UTC) and
// browser output identical, which avoids hydration mismatches.
// shortcut: one hard-coded zone, upgrade to a per-venue time zone if events leave Central time.
export const TIME_ZONE = "America/Chicago";

export function formatEventDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
