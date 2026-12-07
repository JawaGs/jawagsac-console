import createClient from "openapi-fetch";
import type { paths } from "./generated/schema";

/**
 * Typed client for the back-office API. Paths, parameters and response bodies
 * come from openapi.yaml, so a contract change breaks callers at compile time.
 *
 * The default base URL is relative: the API lives on the origin of the page
 * that is showing the app (the shell, or a remote running standalone).
 */
export const createApiClient = (baseUrl = "/api") =>
  createClient<paths>({
    baseUrl,
    // Look fetch up on every call instead of capturing it once, so request
    // interceptors installed later (MSW in Node tests) are honored.
    fetch: (request) => globalThis.fetch(request),
  });

export type ApiClient = ReturnType<typeof createApiClient>;

/**
 * Query parameters of a GET path. Annotate query objects with it: openapi-fetch
 * infers `params` generically, which loses excess-property checks, so a
 * renamed or removed parameter would otherwise still compile.
 */
export type QueryParams<Path extends keyof paths> = paths[Path] extends { get: { parameters: { query?: infer Q } } }
  ? NonNullable<Q>
  : never;
