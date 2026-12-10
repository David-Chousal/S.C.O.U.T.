"""Fred, the site's chat, drawn as the console's Fred panel (ADR-0020 §5).

The look is the console's (console/web assistant.css): a white surface on a hairline, question
bubbles on accent-soft, suggestions as small keys, a composer on the input border. The back end
is unchanged: chat.js posts only to CHAT_ENDPOINT.
"""

CSS = """/* ── Fred ─────────────────────────────────────────────────────────────────── */
.chat{z-index:var(--z-dialog)}
.chat-toggle{border:none;background:none;cursor:pointer;color:inherit;padding:0;font:inherit}
/* The launcher, in the header at every width: the chat icon, with Fred's name beside it from
   1024 px (navigation.py). On a phone it stands beside the burger. */
.nav-chat{display:inline-flex;gap:var(--space-1);color:var(--ink-muted);
  transition:color var(--dur-2) var(--ease-out);min-width:var(--control-sm);min-height:var(--control-sm);
  align-items:center;justify-content:center}
.nav-chat:hover,.chat.chat-open .nav-chat{color:var(--accent)}
.nav-chat svg{width:var(--icon);height:var(--icon)}
.nav-chat-label{display:none;font:var(--type-small-medium)}
/* The panel: one card above the page's corner. It never dims the page; it closes from its
   header or with Escape. */
.chat-panel{position:fixed;right:var(--space-4);bottom:var(--space-4);z-index:var(--z-dialog);
  width:min(var(--drawer),calc(100vw - var(--space-8)));height:min(var(--dialog),calc(100dvh - var(--space-8)));
  display:grid;grid-template-rows:minmax(0,1fr) auto;gap:var(--space-3);padding:var(--space-4) var(--space-6);
  background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-md);
  box-shadow:var(--shadow-pop);opacity:0;transform:translateY(var(--space-2));visibility:hidden;
  transition:opacity var(--dur-3) var(--ease-in),transform var(--dur-3) var(--ease-in),visibility 0s var(--dur-3)}
.chat.chat-open .chat-panel{opacity:1;transform:none;visibility:visible;
  transition:opacity var(--dur-3) var(--ease-out),transform var(--dur-3) var(--ease-out),visibility 0s}
.chat-glass{display:grid;grid-template-rows:auto minmax(0,1fr);gap:var(--space-3);min-height:0}
.chat-head{display:flex;align-items:center;gap:var(--space-3);padding-bottom:var(--space-3);
  border-bottom:1px solid var(--line)}
.chat-avatar{flex:none;width:var(--control);height:var(--control);border-radius:var(--radius-full);
  background:var(--accent);display:grid;place-items:center;overflow:hidden}
.chat-avatar img{width:var(--icon);height:var(--icon);object-fit:contain;display:block;filter:brightness(0) invert(1)}
.chat-id{min-width:0}
.chat-id b{display:block;color:var(--ink);font:var(--type-title)}
.chat-id span{display:block;color:var(--ink-muted);font:var(--type-small)}
.chat-close{margin-left:auto;width:var(--control-sm);height:var(--control-sm);border:none;
  border-radius:var(--radius-sm);background:none;color:var(--ink-muted);cursor:pointer;
  display:grid;place-items:center;padding:0;transition:background-color var(--dur-2) var(--ease-out)}
.chat-close svg{width:var(--icon);height:var(--icon);display:block}
.chat-close:hover{color:var(--ink);background:var(--surface-sunken)}
/* Turns: the question on accent-soft at the right, Fred's answer as plain text at the left. */
.chat-log{min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;
  gap:var(--space-4)}
.chat-row{display:flex;flex-direction:column;max-width:85%}
.chat-row-user{align-self:flex-end;align-items:flex-end}
.chat-row-bot{align-self:flex-start;align-items:flex-start;max-width:100%}
.chat-msg{font:var(--type-body);overflow-wrap:anywhere}
.chat-bot{color:var(--ink)}
.chat-user{padding:var(--space-2) var(--space-3);border-radius:var(--radius-md);background:var(--accent-soft);
  color:var(--ink);font:var(--type-body-medium)}
.chat-meta{margin-top:var(--space-1);color:var(--ink-muted);font:var(--type-small)}
.chat-typing{color:var(--ink-muted)}
/* Starter questions: small console keys. */
.chat-chips{display:grid;justify-items:start;gap:var(--space-2);margin-top:var(--space-1)}
.chat-chip{min-height:var(--control-sm);padding:var(--space-1) var(--space-2);border:1px solid var(--line-strong);
  border-radius:var(--radius-sm);background:var(--surface);color:var(--ink);font:var(--type-small-medium);
  text-align:left;cursor:pointer;box-shadow:var(--bevel);transition:background-color var(--dur-2) var(--ease-out)}
.chat-chip:hover{background:var(--surface-sunken)}
/* Composer: the console's input, with the send key inside it. */
.chat-form{padding-top:var(--space-3);border-top:1px solid var(--line)}
.chat-field{display:flex;align-items:center;gap:var(--space-2);min-height:var(--control-lg);
  padding:0 var(--space-1) 0 var(--space-2);border:1px solid var(--line-strong);border-radius:var(--radius-sm);
  background:var(--surface);transition:border-color var(--dur-2) var(--ease-out)}
.chat-field:focus-within{border-color:var(--accent);box-shadow:var(--ring)}
.chat-input{flex:1;min-width:0;border:none;background:none;padding:var(--space-2) 0;
  color:var(--ink);font:var(--type-body)}
.chat-input::placeholder{color:var(--ink-muted)}
.chat-input:focus{outline:none}
.chat-send{flex:none;width:var(--control-sm);height:var(--control-sm);border:none;border-radius:var(--radius-sm);
  background:none;color:var(--accent);display:grid;place-items:center;cursor:pointer;padding:0;
  transition:background-color var(--dur-2) var(--ease-out)}
.chat-send:hover{background:var(--accent-soft)}
.chat-send svg{width:var(--icon);height:var(--icon)}
/* On a phone Fred is a full-screen sheet that rises from the bottom, as the menu is: no card
   edge, the page behind held still, the starter questions as full-width ruled rows, and a 16 px
   field so iOS does not zoom the page on focus. */
@media(max-width:639px){
  html:has(.chat-open){overflow:hidden}
  .chat-panel{inset:0;width:auto;height:100dvh;border:0;border-radius:0;box-shadow:none;
    padding:env(safe-area-inset-top) var(--space-4) calc(var(--space-3) + env(safe-area-inset-bottom));transform:translateY(var(--space-8))}
  .chat-head{min-height:var(--topbar);padding:0}
  .chat-chips{justify-items:stretch;gap:0;margin-top:var(--space-3)}
  .chat-chip{min-height:var(--control-touch);padding:0;border:0;border-top:1px solid var(--line);border-radius:0;
    background:none;box-shadow:none;font:var(--type-body-medium)}
  .chat-field{min-height:var(--control-touch)}
  .chat-input{font:var(--type-prose)}}
"""
