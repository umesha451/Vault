import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  // Node scripts run against a live app, not part of the bundle.
  { ignores: ["e2e/**"] },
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
  // Module layers: workspace (composes the screen) -> feature modules -> common.
  // A feature never reaches up into workspace; common never depends on a feature.
  {
    files: [
      "src/community/auth/**",
      "src/community/article/**",
      "src/community/inspo/**",
      "src/community/comment/**",
      "src/community/project/**",
      "src/community/readability/**",
      "src/community/user/**"
    ],
    ignores: ["**/*.test.ts", "**/*.test.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["~community/workspace/*"],
              message:
                "Feature modules must not import workspace; pass data in as props."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/community/common/**"],
    ignores: ["**/*.test.ts", "**/*.test.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "~community/workspace/*",
                "~community/auth/*",
                "~community/article/*",
                "~community/inspo/*",
                "~community/comment/*",
                "~community/project/*",
                "~community/readability/*",
                "~community/user/*"
              ],
              message: "common must not depend on feature modules."
            }
          ]
        }
      ]
    }
  },
  {
    ignores: [".next/**", "node_modules/**", "coverage/**", "next-env.d.ts"]
  }
];

export default config;
