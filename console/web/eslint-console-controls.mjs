// One size and one look for buttons, choices and dropdowns (CLAUDE.md standing rule 11, ADR-0019).
// On a page they are compact (size="sm"). Forms, dialogs and the signed-out cards use the standard
// size, because they sit beside text boxes. This fails CI when a page forgets.
const SIZED = new Set(["Key", "ConfirmKey", "Segmented"]);
const ROOMY = new Set(["form", "Dialog", "AccountDialog"]);

const nameOf = (element) => element.name.name;
const attribute = (element, name) => element.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === name);

/** Whether the control sits in a form, a dialog or a dialog's footer. */
function isRoomy(node) {
  for (let at = node.parent; at; at = at.parent) {
    if (at.type === "JSXElement" && at.openingElement !== node && ROOMY.has(nameOf(at.openingElement))) return true;
    if (at.type === "JSXAttribute" && at.name.name === "footer") return true;
  }
  return false;
}

export const controlSize = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      size: "On a page, {{name}} is the compact size: add size=\"sm\". Only forms, dialogs and sign-in cards use the standard size (CLAUDE.md rule 11).",
      rawKey: "On a page, a link or button drawn as a key needs sc-key--sm too (CLAUDE.md rule 11).",
      select: "Use <Select> from components/ui/select.tsx, the console's one dropdown (CLAUDE.md rule 11).",
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const name = nameOf(node);
        if (name === "select") return context.report({ node, messageId: "select" });
        if (attribute(node, "type")?.value?.value === "submit" || isRoomy(node)) return;
        if (SIZED.has(name)) {
          if (!attribute(node, "size")) context.report({ node, messageId: "size", data: { name } });
          return;
        }
        const classes = String(attribute(node, "className")?.value?.value ?? "").split(" ");
        if (classes.includes("sc-key") && !classes.includes("sc-key--sm")) context.report({ node, messageId: "rawKey" });
      },
    };
  },
};
