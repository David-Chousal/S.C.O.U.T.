// The console design contract (ADR-0019): type, space, radius, shadow, motion and tracking come
// from the generated tokens in src/styles/tokens.css, never raw values. 0 and relative units
// (em, %) stay allowed; lengths and times must be a var(--…) token or a calc() of tokens.
const NONZERO_PX = /(^|[^\w.-])(?:[1-9]\d*(?:\.\d+)?|0?\.\d+)px/;
const NONZERO_TIME = /(^|[^\w.-])(?:[1-9]\d*(?:\.\d+)?|0?\.\d+)m?s\b/;
const RAW_COLOUR = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;

// Buttons, choices and dropdowns are drawn in one place each. Anywhere else may place or stretch one,
// never redraw it (CLAUDE.md standing rule 11).
const CONTROL = /\.sc-(key|seg|input--select)(?![\w-]*mark)(?=$|[\s.:,)>+~[-])/;
const DRAWN = ["height", "min-height", "background", "background-color", "border", "border-color", "border-radius", "box-shadow", "font", "font-size", "color"];

const config = {
  ignoreFiles: ["src/styles/tokens.css"],
  overrides: [{
    files: ["src/styles/components/{key,segmented,fields}.css"],
    rules: { "rule-selector-property-disallowed-list": null },
  }],
  rules: {
    "color-no-hex": true,
    "rule-selector-property-disallowed-list": { [CONTROL]: DRAWN },
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla"],
    "declaration-property-value-disallowed-list": {
      "/^font(-size)?$/": [NONZERO_PX],
      "/^line-height$/": [NONZERO_PX],
      "/^letter-spacing$/": [/[1-9]|\.\d/],
      "/^(padding|margin)(-.+)?$/": [NONZERO_PX],
      "/^(row-|column-)?gap$/": [NONZERO_PX],
      "/^border(-.+)?-radius$/": [NONZERO_PX, /%/],
      "/^box-shadow$/": [NONZERO_PX, RAW_COLOUR],
      "/^(transition|animation)(-duration|-delay)?$/": [NONZERO_TIME],
    },
  },
};

export default config;
