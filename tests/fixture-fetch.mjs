const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.pathname.startsWith("/rest/v1/")) {
    return originalFetch(process.env.NEXT_PUBLIC_SUPABASE_URL + url.pathname + url.search, request);
  }
  if (url.hostname === "127.0.0.1") return originalFetch(request);
  throw new Error("Non-local request disabled during browser tests");
};
