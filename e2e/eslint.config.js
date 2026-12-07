import config from "@jawagsac/config/eslint";

export default [...config, { ignores: ["playwright-report", "test-results"] }];
