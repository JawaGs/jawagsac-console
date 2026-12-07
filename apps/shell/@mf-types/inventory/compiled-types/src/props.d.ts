/** Everything the shell passes down. The remote owns no routing or theme state of its own. */
export interface RemoteAppProps {
    /** Path the shell mounts this app under, e.g. "/inventory". */
    basePath: string;
    theme: "light" | "dark";
    user: {
        name: string;
        role: string;
    };
}
