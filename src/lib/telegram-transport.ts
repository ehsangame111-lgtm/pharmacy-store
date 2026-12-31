import { Agent, request } from "node:https";

// Only Telegram uses this local proxy. Hosted deployments default to direct fetch.
const proxy = process.env.TELEGRAM_PROXY_URL?.trim();
const agent = proxy ? new Agent({ keepAlive: true, ...{ proxyEnv: { HTTPS_PROXY: proxy } } }) : undefined;

export async function telegramFetch(url: string, init: RequestInit) {
  const signal = init.signal ?? AbortSignal.timeout(12000);
  if (!agent) return fetch(url, { ...init, signal, cache: "no-store" });
  const payload = new Request(url, init);
  const body = Buffer.from(await payload.arrayBuffer());
  return new Promise<Response>((resolve, reject) => {
    const req = request(url, {
      method: "POST", agent, signal,
      headers: { "content-type": payload.headers.get("content-type") ?? "application/json", "content-length": body.length },
    }, res => {
      const chunks: Buffer[] = [];
      res.on("data", chunk => chunks.push(chunk));
      res.on("error", reject);
      res.on("end", () => resolve(new Response(Buffer.concat(chunks), { status: res.statusCode })));
    });
    req.on("error", reject);
    req.end(body);
  });
}
