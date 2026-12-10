/* The HTML part of the console's emails, styled like the console's sign-in page since the 2026-12-10
 * revamp: white, no framed card, the wordmark with its mono tag on top, a large title, the primary
 * key in accent with its keybed edge, label/value pairs under mono labels, and codes and links in a
 * plain sunken box. Corners follow the console's tokens (4 px keys, 6 px boxes).
 *
 * Email clients ignore stylesheets and many CSS features, so everything is inline and laid out
 * with tables. No images, remote fonts or anything that loads from a server: DM Sans and
 * JetBrains Mono are named first and fall back to the reader's system fonts. */

// The console's light tokens (console/web/src/styles/tokens.css). Email is always light.
const T = {
  page: "#ffffff",
  sunken: "#f1f1f0",
  line: "#ddd6d0",
  ink: "#2b2520",
  muted: "#6f6760",
  accent: "#1f6763",
  accentEdge: "#164a47", // the key's keybed: accent under a 28% black inset, as in key.css
  onAccent: "#fffcfa",
};
const SANS = "'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono','SF Mono',Menlo,Consolas,monospace";
const RADIUS_KEY = "4px";
const RADIUS_BOX = "6px";
const SITE = "https://console.scoutscu.com";

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const tag = (text) =>
  `<span style="font:500 11px/14px ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${T.muted}">${escapeHtml(text)}</span>`;

/** The sign-in page's wordmark: bold S.C.O.U.T. with the mono CONSOLE tag after it. */
const wordmark = () =>
  `<div style="margin:0 0 32px"><span style="font:700 22px/1 ${SANS};letter-spacing:-.02em;color:${T.ink}">S.C.O.U.T.</span>` +
  `&nbsp;&nbsp;${tag("Console")}</div>`;

const paragraph = (text) => `<p style="margin:0 0 12px;font:400 15px/22px ${SANS};color:${T.ink}">${escapeHtml(text)}</p>`;

function facts(rows) {
  const cells = rows.map(([label, value]) =>
    `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid ${T.line};vertical-align:top;white-space:nowrap">${tag(label)}</td>` +
    `<td style="padding:10px 0;border-top:1px solid ${T.line};font:500 14px/20px ${SANS};color:${T.ink}">${escapeHtml(value)}</td></tr>`);
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:8px 0 24px;border-collapse:collapse;border-bottom:1px solid ${T.line}">${cells.join("")}</table>`;
}

/** The sign-in key: accent, full width, the label on the left and a Return mark on the right. */
function primaryKey(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;border-collapse:separate"><tr>` +
    `<td style="background:${T.accent};border:1px solid ${T.accent};border-bottom:3px solid ${T.accentEdge};border-radius:${RADIUS_KEY}">` +
    `<a href="${href}" style="display:block;padding:11px 16px 10px;font:500 15px/18px ${SANS};color:${T.onAccent};text-decoration:none">` +
    `${escapeHtml(label)}<span style="float:right;opacity:.8" aria-hidden="true">&#8629;</span></a></td></tr></table>`;
}

/** The address behind the key, for clients that block links: a plain sunken box. */
function secretBox(href) {
  return `<p style="margin:0 0 6px;font:400 13px/18px ${SANS};color:${T.muted}">Or paste this address into your browser:</p>` +
    `<div style="margin:0 0 24px;padding:12px 14px;border:1px solid ${T.line};border-radius:${RADIUS_BOX};background:${T.sunken};` +
    `font:400 13px/18px ${MONO};color:${T.ink};word-break:break-all">${href}</div>`;
}

/** A one-time code, large and spaced so it reads at a glance and copies cleanly. */
function codeBox(code) {
  return `<div style="margin:4px 0 24px;padding:20px 16px;border:1px solid ${T.line};border-radius:${RADIUS_BOX};background:${T.sunken};text-align:center;` +
    `font:700 32px/36px ${MONO};letter-spacing:.32em;color:${T.ink}">${escapeHtml(code)}</div>`;
}

const subtitle = (text) => `<h2 style="margin:0 0 4px;font:600 16px/24px ${SANS};color:${T.ink}">${escapeHtml(text)}</h2>`;

const mutedLink = (href, label) =>
  `<p style="margin:-16px 0 24px;font:400 13px/18px ${SANS};color:${T.muted}">` +
  `<a href="${escapeHtml(href)}" style="color:${T.muted};text-decoration:underline">${escapeHtml(label)}</a></p>`;

/** A titled facts table with an optional muted link under it: one per alert in an alert email. */
function group({ title, facts: rows, link }) {
  return (title ? subtitle(title) : "") + facts(rows) + (link ? mutedLink(link.href, link.label) : "");
}

const footerLink = (path, label) => `<a href="${SITE}${path}" style="color:${T.muted};text-decoration:underline">${label}</a>`;

/**
 * @param {{ title: string, intro: string[], facts?: [string, string][],
 *   groups?: { title?: string, facts: [string, string][], link?: { label: string, href: string } }[],
 *   action?: { label: string, href: string }, code?: string, notes: string[] }} content
 *   A link email has an action (the key and the address box); a code email has a code instead.
 * @returns {string}
 */
export function emailHtml({ title, intro, facts: rows = [], groups = [], action, code, notes }) {
  const href = action ? escapeHtml(action.href) : "";
  const body =
    `<td style="padding:8px 4px 0">` +
    wordmark() +
    `<h1 style="margin:0 0 12px;font:700 28px/34px ${SANS};letter-spacing:-.02em;color:${T.ink}">${escapeHtml(title)}</h1>` +
    intro.map(paragraph).join("") +
    `<div style="height:8px;line-height:8px">&nbsp;</div>` +
    groups.map(group).join("") +
    (rows.length ? facts(rows) : "") +
    (code ? codeBox(code) : "") +
    (action ? primaryKey(href, action.label) + secretBox(href) : "") +
    notes.map((note) => `<p style="margin:0 0 8px;font:400 13px/18px ${SANS};color:${T.muted}">${escapeHtml(note)}</p>`).join("") +
    "</td>";
  const footer = `<td style="padding:24px 4px 0;border-top:1px solid ${T.line};font:400 12px/18px ${SANS};color:${T.muted}">` +
    "Sent by the S.C.O.U.T. Console, console.scoutscu.com. Santa Clara University senior design, 2026–27.<br>" +
    `${footerLink("/privacy/", "Privacy")} &nbsp;·&nbsp; ${footerLink("/terms/", "Terms")}</td>`;
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    `<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(title)}</title></head>` +
    `<body style="margin:0;padding:32px 16px;background:${T.page}">` +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;margin:0 auto;border-collapse:separate">' +
    `<tr>${body}</tr><tr><td style="height:32px;line-height:32px">&nbsp;</td></tr><tr>${footer}</tr></table></body></html>`;
}
