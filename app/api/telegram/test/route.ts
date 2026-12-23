import { getSessionUser } from "@/lib/auth";
import { notify } from "@/lib/telegram";

export async function POST() {
  if ((await getSessionUser())?.role !== "ADMIN") return new Response(null, { status: 403 });
  const success = await notify("سفارش", "آزمایشی");
  return Response.json({ success }, { status: success ? 200 : 503 });
}
