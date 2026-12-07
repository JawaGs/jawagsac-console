import { Badge, Card, version as designSystemVersion, type BadgeTone } from "@jawagsac/design-system";
import { useEffect, useState, version as reactVersion } from "react";
import { version as reactDomVersion } from "react-dom";
import satisfies from "semver/functions/satisfies";
import {
  loadRemoteModule,
  remoteEntries,
  remoteLabels,
  remoteNames,
  simulatedDown,
  useRemoteLoadInfo,
  type RemoteLoadStatus,
  type RemoteName,
} from "./remotes";

/** The parts of mf-manifest.json this page reads. */
interface Manifest {
  metaData?: { buildInfo?: { buildVersion?: string; buildTime?: string } };
  shared?: Array<{ name: string; version: string; requiredVersion?: string; singleton?: boolean }>;
}

type ManifestState = { state: "loading" } | { state: "ok"; manifest: Manifest } | { state: "unreachable" };

/** What the shell itself provides to every remote (the copies actually running in this page). */
const hostShared: Record<string, string> = {
  react: reactVersion,
  "react-dom": reactDomVersion,
  "@jawagsac/design-system": designSystemVersion,
};

const statusText: Record<RemoteLoadStatus, { label: string; tone: BadgeTone }> = {
  "not-loaded": { label: "Not loaded yet", tone: "neutral" },
  loading: { label: "Loading", tone: "info" },
  loaded: { label: "Loaded", tone: "success" },
  failed: { label: "Unavailable, fallback shown", tone: "danger" },
};

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

function useManifests(): Record<RemoteName, ManifestState> {
  const [manifests, setManifests] = useState<Record<RemoteName, ManifestState>>(
    () => Object.fromEntries(remoteNames.map((name) => [name, { state: "loading" }])) as Record<RemoteName, ManifestState>,
  );

  useEffect(() => {
    const controller = new AbortController();
    for (const name of remoteNames) {
      // Make sure each remote has been loaded at least once, so its status and load time are real.
      loadRemoteModule(`${name}/Widget`).catch(() => {});
      fetch(remoteEntries[name], { signal: controller.signal })
        .then((response) => (response.ok ? (response.json() as Promise<Manifest>) : Promise.reject(new Error())))
        .then(
          (manifest) => setManifests((current) => ({ ...current, [name]: { state: "ok", manifest } })),
          () => !controller.signal.aborted && setManifests((current) => ({ ...current, [name]: { state: "unreachable" } })),
        );
    }
    return () => controller.abort();
  }, []);

  return manifests;
}

export function StatusPage() {
  const manifests = useManifests();
  const loadInfo = useRemoteLoadInfo();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold">Federation status</h1>
        <p className="mt-2 max-w-3xl text-muted">
          This page is put together in your browser from separate apps. Each team deploys its app on its own schedule;
          the console downloads the latest version of each one while you browse. Here you can see where each part came
          from, which version it is, and whether it loaded.
        </p>
        {simulatedDown && (
          <p className="mt-2 text-sm">
            <Badge tone="warning">Demo</Badge> {remoteLabels[simulatedDown]} is pointed at an address that does not
            exist, to show what happens when a team's app is down.
          </p>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {remoteNames.map((name) => {
          const info = loadInfo.get(name) ?? { status: "not-loaded" as const };
          const manifest = manifests[name];
          const buildInfo = manifest.state === "ok" ? manifest.manifest.metaData?.buildInfo : undefined;
          return (
            <Card key={name} title={`${remoteLabels[name]} app`} eyebrow="Separate deployment" titleAs="h2">
              <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2 text-sm">
                <dt className="text-muted">Status</dt>
                <dd>
                  <Badge tone={statusText[info.status].tone}>{statusText[info.status].label}</Badge>
                </dd>
                <dt className="text-muted">Loaded from</dt>
                <dd className="font-mono text-xs break-all">{remoteEntries[name]}</dd>
                <dt className="text-muted">Version</dt>
                <dd>{buildInfo?.buildVersion ?? (manifest.state === "loading" ? "…" : "Unknown")}</dd>
                <dt className="text-muted">Built</dt>
                <dd>
                  {buildInfo?.buildTime
                    ? dateTime.format(new Date(buildInfo.buildTime))
                    : manifest.state === "loading"
                      ? "…"
                      : "Unknown"}
                </dd>
                <dt className="text-muted">Load time</dt>
                <dd>{info.loadMs !== undefined ? `${info.loadMs} ms` : "—"}</dd>
                {info.status === "failed" && info.error && (
                  <>
                    <dt className="text-muted">Problem</dt>
                    <dd>{info.error}</dd>
                  </>
                )}
              </dl>
            </Card>
          );
        })}
      </div>

      <Card title="Shared libraries" eyebrow="Downloaded once, used by every app" titleAs="h2">
        <p className="mb-4 max-w-3xl text-sm text-muted">
          React and the design system are shared: the console loads one copy and every app uses it, instead of each app
          downloading its own. Each app states which versions it works with. If an app asks for a version the console
          doesn't have, the app still runs with the console's copy and a warning is logged for its developers. A
          stricter setting would stop that app from loading instead.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Shared library versions: what the console provides and what each app accepts</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Library</th>
                <th scope="col" className="py-2 pr-4 font-medium">Console provides</th>
                {remoteNames.map((name) => (
                  <th key={name} scope="col" className="py-2 pr-4 font-medium">
                    {remoteLabels[name]} accepts
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(hostShared).map(([library, provided]) => (
                <tr key={library} className="border-b border-border last:border-0">
                  <th scope="row" className="py-2 pr-4 text-left font-mono text-xs font-normal">
                    {library}
                  </th>
                  <td className="py-2 pr-4">{provided}</td>
                  {remoteNames.map((name) => (
                    <td key={name} className="py-2 pr-4">
                      <Requirement manifest={manifests[name]} library={library} provided={provided} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Requirement({ manifest, library, provided }: { manifest: ManifestState; library: string; provided: string }) {
  if (manifest.state === "loading") return <span className="text-muted">…</span>;
  if (manifest.state === "unreachable") return <span className="text-muted">Unknown (app unreachable)</span>;
  const shared = manifest.manifest.shared?.find((entry) => entry.name === library);
  if (!shared?.requiredVersion) return <span className="text-muted">Not shared</span>;
  const compatible = satisfies(provided, shared.requiredVersion);
  return (
    <span className="flex flex-wrap items-center gap-2">
      <code className="font-mono text-xs">{shared.requiredVersion}</code>
      <Badge tone={compatible ? "success" : "warning"}>{compatible ? "Compatible" : "Mismatch, warning logged"}</Badge>
    </span>
  );
}
