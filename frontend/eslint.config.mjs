import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-unused-vars": "error",
      // Vault hard rules: no `undefined`, no DOM query selectors.
      "no-restricted-syntax": [
        "error",
        {
          selector: "Identifier[name='undefined']",
          message: "Do not write `undefined`; guard with && and truthiness."
        },
        {
          selector: "TSUndefinedKeyword",
          message: "Do not write `undefined`; use `?:` for optional fields."
        },
        {
          selector:
            "CallExpression[callee.property.name=/^(querySelector|querySelectorAll|getElementById|getElementsByClassName|getElementsByTagName|closest)$/]",
          message: "Use React refs instead of DOM query selectors."
        }
      ]
    }
  },
  {
    ignores: [".next/**", "node_modules/**", "coverage/**", "next-env.d.ts"]
  }
];

export default config;
