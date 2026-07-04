// Stub for the "server-only" package when running tests outside of Next.js's
// bundler — Next.js swaps it to a no-op for server bundles, but its default
// entry point unconditionally throws, which breaks running modules under
// vitest/Node directly. See vitest.config.ts's `resolve.alias`.
export {};
