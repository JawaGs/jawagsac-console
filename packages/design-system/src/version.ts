import pkg from "../package.json" with { type: "json" };

/** Version of the design system bundled with this copy, shown on the Federation status page. */
export const version: string = pkg.version;
