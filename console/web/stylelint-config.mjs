// The console design contract (ADR-0019): type, space, radius, shadow, motion and tracking come
// from the generated tokens in src/styles/tokens.css, never raw values. 0 and relative units
// (em, %) stay allowed; lengths and times must be a var(--…) token or a calc() of tokens.
const NONZERO_PX = /(^|[^\w.-])(?:[1-9]\d*(?:\.\d+)?|0?\.\d+)px/;
const NONZERO_TIME = /(^|[^\w.-])(?:[1-9]\d*(?:\.\d+)?|0?\.\d+)m?s\b/;
const RAW_COLOUR = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;

const config = {
  ignoreFiles: ["src/styles/tokens.css"],
  rules: {
    "color-no-hex": true,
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
