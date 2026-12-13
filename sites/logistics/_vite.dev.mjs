// Dev-only config for this site: its own dep-optimizer cache so parallel dev servers on the
// shared repo do not invalidate each other (504 Outdated Optimize Dep). Not used by the build.
export default { cacheDir: 'node_modules/.vite-logistics', server: { port: 5207, strictPort: true, host: '127.0.0.1' } };
