// What each token scope lets a script do, in the words the New token card uses.

export interface ScopeInfo { title: string; detail: string }

export const SCOPE_INFO: Record<string, ScopeInfo> = {
  "read:telemetry": { title: "Read data", detail: "Buoys, readings, heat stress, settings and firmware jobs." },
  "write:settings": { title: "Change buoy settings", detail: "Any remote setting: transmits a day, reading interval, recording length, battery limits and the humidity alert." },
  "write:firmware": { title: "Send firmware", detail: "Upload a signed bundle to a buoy, or cancel one it has not accepted." },
};

export const scopeTitle = (scope: string): string => SCOPE_INFO[scope]?.title ?? scope;
