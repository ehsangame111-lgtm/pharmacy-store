// Only send a reference. Patient details and attachments stay in the application.
export async function notify(kind: "سفارش" | "نسخه", reference: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId || !/^-?\d+$/.test(chatId)) return false;
  try {
    const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: kind + " جدید برای بررسی در پنل مدیریت\n" + reference }),
      signal: AbortSignal.timeout(4000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
