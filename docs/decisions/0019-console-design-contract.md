# ADR-0019 — Console Design Contract and Information Architecture

- **Status:** 🟢 Accepted 2026-12-03 (David)
- **Update 2026-12-31:** built and deployed (PRs [#376](https://github.com/David-Chousal/S.C.O.U.T./pull/376), [#383](https://github.com/David-Chousal/S.C.O.U.T./pull/383) and [#384](https://github.com/David-Chousal/S.C.O.U.T./pull/384), 2026-12-04 to
  2026-12-08)
- **Date raised:** 2026-12-03 (David Chousal Cantu)
- **Owner:** CS lead (David Chousal Cantu)
- **Implements:** [SCO-323](https://linear.app/scout1/issue/SCO-323) to
  [SCO-334](https://linear.app/scout1/issue/SCO-334)
- **Builds on:** [ADR-0012](0012-authenticated-console.md) (the console),
  [console design audit](../engineering/console-design-audit-2026-12-03.md) and its
  [second pass](../engineering/console-design-audit-pass-2-2026-12-03.md)

> **Summary** — Every console screen is held to one design contract: six type tokens, one spacing
> scale, two control heights, three breakpoints, three motion durations, one focus ring, one status
> glyph map, and status colours that stay distinct for colour-blind users. The console also gains a
> page per buoy and a top-level Activity page, and its menu is grouped into Monitor, Produce and
> Manage. Guests see the same controls as members and are told why a change is refused.

---

## Context

The two-pass audit of 2026-12-03 found 169 problems in the live console. Most trace back to
the same cause: there were tokens for colour but not for type, motion, elevation or breakpoints,
and the tokens that did exist (`--topbar`, `--row`, `--sidebar`) were not read by the components.
The result was 40 font declarations, 11 durations, 18 shadows, 9 breakpoints and 5 control
heights. Light `--negative` and `--caution` were ΔE 0.6 apart under deuteranopia, and the chart
annotation colour was identical to buoy 2's series colour.

The information architecture had a second cause: no object page. A buoy's status, values,
settings and history sat on four different pages, and the audit log, the answer to "what changed
this week?", sat under Developer.

## Decision

1. **The design contract in [audit 2 §6](../engineering/console-design-audit-pass-2-2026-12-03.md#6-the-design-contract-what-exquisite-means-here)
   is binding** for all console work: the type tokens (§6.1), space, size, shape, motion and
   breakpoint tokens (§6.2), page rhythm (§6.3), component rules (§6.4) and the 12-point
   definition of done (§6.5). A console PR that misses a point says so in its Open tasks.
2. **Tokens are generated, never hand-edited.** Colour, type, space and motion come from
   `analytics/telemetry/site/theme/tokens.py` through `scripts/export_console_tokens.py`. A
   stylelint rule refuses raw px or hex in font, spacing, radius, shadow and duration
   declarations. *Note, 2026-12-30:* the night theme's neutrals have been charcoal, not Tideline's
   abyss, since 2026-12-08. They were first edited into `tokens.css` by hand; they now live in the
   exporter, and a console test fails if `tokens.css` is not what the generator writes. This is a
   console-only exception to the rejected "console-only colour overrides" below.
3. **Colour-blind safety is tested.** `test_console_tokens.py` simulates deuteranopia and
   protanopia (Machado 2009) and fails any status pair under ΔE 20 or chart-series pair under
   ΔE 15. Status is always glyph, word and colour together.
4. **Caution moves to a lighter amber and annotation leaves the status hues, in the shared
   Tideline source**, so the public site changes with the console. One system, not two.
5. **Each buoy has a page**, `/fleet/?buoy=N`, holding its status, values, settings, heat stress
   and activity. Buoy settings leave the Settings page; `/settings/?buoy=N` redirects.
6. **The audit log becomes a top-level Activity page**, grouped by day and filtered by buoy,
   person and type, in plain sentences.
7. **The menu is grouped**: Monitor (Dashboard, Fleet, Stations, Readings, Activity), Produce
   (Reports, Fred), Manage (Team, Settings, Developer), with Help at the foot. Under 1024 px it is
   an icon rail. Phones get a bottom bar only: Dashboard, Fleet, Readings, Activity, More.
8. **Keyboard shortcuts stay off by default.** The go-to keys are remapped to mnemonics and their
   conflicts fixed; keycaps are hidden while shortcuts are off. No ⌘K command palette for now.
9. **Guests see enabled controls.** Using one explains that guests can look but not change
   anything, and who to ask. The Worker still refuses every guest write.

10. **Every control has one look and one size, enforced by lint** (added 2026-12-30). Buttons, text
    boxes, dropdowns, segmented choices and row menus are compact on pages, in dialogs and in forms;
    only the signed-out cards are larger. The controls have no size option, a page may place one but
    not redraw it, and there is one dropdown. The full table is standing rule 11 in
    [CLAUDE.md](../../CLAUDE.md); `eslint-config.mjs` and `stylelint-config.mjs` in `console/web`
    fail CI when a page breaks it.

## Alternatives rejected

- **Shortcuts on by default with a ⌘K palette** (the audit's recommendation): David chose to keep
  them opt-in. Keycaps that do nothing are removed instead, which fixes the trust problem the
  audit raised.
- **Console-only colour overrides**: would split Tideline into two palettes that drift.
- **Disabled controls with a tooltip for guests**: disabled controls cannot take focus, have poor
  contrast and give touch users no reason (GOV.UK Frontend 4.6.0, CMS design system).
- **Leaving buoy settings on the Settings page**: keeps "change this buoy" mixed with personal
  preferences.

## Consequences

- Phase-ordered PRs: tokens first ([SCO-323](https://linear.app/scout1/issue/SCO-323)), then base
  components ([SCO-324](https://linear.app/scout1/issue/SCO-324)) and the shared chart module
  ([SCO-325](https://linear.app/scout1/issue/SCO-325)), then the shell, states, pages and the
  redesigns.
- The public site's caution and annotation colours change. Its pages are checked in the token PR.
- Every finding's outcome is tracked in the
  [audit ledger](../engineering/console-design-audit-ledger.md).

## Addendum 2026-12-30: the key's proportions

David asked whether the buttons should be restyled across both sites. They keep the pressable key
look, with two corrections:

- **The label is centred.** A key has equal side padding (`--space-3`). Only a key that is showing
  a keycap is tighter on the right (`--space-2`). Before this every key had the tighter right side,
  so nearly all labels sat 2 px right of centre.
- **The lip is 2 px, not 3 px.** It is set once, in `--bevel` and `--bevel-primary`, and the public
  site's `.btn` uses the same tokens. Do not write a lip by hand in a component.

The 4 px corner, outline, colours and 1 px press do not change. The console's one compact size, decided
the same day (item 10), scales the padding down a step: `--space-2` on both sides, `--space-1` on the
right beside a keycap. The signed-out cards keep the 32 px key and `--space-3`.
`console/web/src/components/ui/key-css-test.ts` fails if the padding or the lip drifts.
