import config from "@jawagsac/config/eslint";
import storybook from "eslint-plugin-storybook";

export default [...config, ...storybook.configs["flat/recommended"], { ignores: ["storybook-static", ".vitest"] }];
