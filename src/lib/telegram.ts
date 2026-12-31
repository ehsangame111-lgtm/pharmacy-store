import { telegramFetch } from "./telegram-transport";

// Both apps read the latest admin change. Never reroute to an old chat on a DB error.
export async function notificationChat() {
  const { supabaseAdmin } = await import("@/lib/supabase");
  const { data, error } = await supabaseAdmin.from("ActivityLog")
    .select("details").eq("entity", "Telegram").eq("action", "SET_NOTIFICATION_CHAT")
    .order("createdAt", { ascending: false }).limit(1).maybeSingle();
  if (error) return null;
  const id = data ? data.details : process.env.TELEGRAM_CHAT_ID?.trim();
  return typeof id === "string" && /^-?[1-9]\d{0,15}$/.test(id) ? id : null;
}

// Only send a reference. Patient details and attachments stay in the application.
export async function notify(kind: "سفارش" | "نسخه", reference: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !/^\d+:[\w-]+$/.test(token)) return false;
  const chatId = await notificationChat().catch(() => null);
  if (!chatId) return false;
  try {
    const response = await telegramFetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: kind + " جدید برای بررسی در پنل مدیریت\n" + reference }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const data = await response.json();
    return data.ok === true && Number.isInteger(data.result?.message_id)
      && String(data.result?.chat?.id) === chatId;
  } catch {
    return false;
  }
}
