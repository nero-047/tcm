const base = require("./base");

module.exports = {
  ...base,
  rules: {
    ...base.rules,
    "@typescript-eslint/no-namespace": "off",
    "no-console": "off",
  },
};
