/* A device's name for the sessions list, from its User-Agent: "Chrome on macOS". Only this short
 * label is stored. Order matters: Edge and Opera also say Chrome, and Chrome also says Safari. */

const BROWSERS = [[/\bEdgA?\/|\bEdgiOS\//, "Edge"], [/\bOPR\//, "Opera"], [/\bSamsungBrowser\//, "Samsung Internet"],
  [/\bFirefox\/|\bFxiOS\//, "Firefox"], [/\bChrome\/|\bCriOS\//, "Chrome"], [/\bSafari\//, "Safari"]];
const SYSTEMS = [[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/CrOS/, "ChromeOS"],
  [/Windows/, "Windows"], [/Macintosh|Mac OS X/, "macOS"], [/Linux/, "Linux"]];

const match = (table, text) => table.find(([pattern]) => pattern.test(text))?.[1] ?? "";

export function deviceLabel(userAgent) {
  const text = String(userAgent || "").slice(0, 512);
  const browser = match(BROWSERS, text);
  const system = match(SYSTEMS, text);
  return browser && system ? `${browser} on ${system}` : browser || system;
}
