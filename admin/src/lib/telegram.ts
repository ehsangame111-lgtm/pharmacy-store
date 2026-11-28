import { getFileBufferFromR2 } from "@/lib/r2";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

export async function getLatestChatId(): Promise<string | number | null> {
  const envChatId = process.env.TELEGRAM_CHAT_ID;
  if (envChatId && envChatId.trim() !== "") {
    return envChatId.trim();
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates`, {
      cache: "no-store",
    });
    const data = await res.json();
    if (data.ok && data.result.length > 0) {
      const last = data.result[data.result.length - 1];
      const chat =
        last.message?.chat ||
        last.channel_post?.chat ||
        last.my_chat_member?.chat ||
        last.callback_query?.message?.chat;
      if (chat?.id) {
        return chat.id;
      }
    }
  } catch (error) {
    console.error("Error auto-discovering Telegram chat ID:", error);
  }
  return null;
}

export async function sendTelegramMessage(
  text: string,
  parseMode: "HTML" | "Markdown" = "HTML"
) {
  try {
    const chatId = await getLatestChatId();
    if (!chatId) {
      console.warn("⚠️ Telegram: No chat ID found. Please send /start to @azdrug_bot first.");
      return { success: false, error: "No chat ID found" };
    }

    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: parseMode,
      }),
    });
    const data = await res.json();
    return { success: data.ok, result: data.result, chatId };
  } catch (error: any) {
    console.error("Failed to send Telegram message:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Send an actual photo to Telegram (with caption)
 */
export async function sendTelegramPhoto(
  photoBufferOrUrl: Buffer | string,
  caption: string,
  parseMode: "HTML" | "Markdown" = "HTML"
) {
  try {
    const chatId = await getLatestChatId();
    if (!chatId) {
      console.warn("⚠️ Telegram: No chat ID found.");
      return { success: false, error: "No chat ID found" };
    }

    const trimmedCaption = caption.length > 1024 ? caption.slice(0, 1020) + "..." : caption;

    let buffer: Buffer | null = null;
    if (Buffer.isBuffer(photoBufferOrUrl)) {
      buffer = photoBufferOrUrl;
    } else if (typeof photoBufferOrUrl === "string") {
      buffer = await getFileBufferFromR2(photoBufferOrUrl);
    }

    if (buffer) {
      const formData = new FormData();
      formData.append("chat_id", String(chatId));
      formData.append(
        "photo",
        new Blob([new Uint8Array(buffer)], { type: "image/jpeg" }),
        "receipt.jpg"
      );
      formData.append("caption", trimmedCaption);
      formData.append("parse_mode", parseMode);

      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.ok) {
        return { success: true, result: data.result, chatId };
      }
      console.warn("Telegram sendPhoto upload failed:", data);
    }

    return sendTelegramMessage(caption, parseMode);
  } catch (err: any) {
    console.error("sendTelegramPhoto error:", err);
    return sendTelegramMessage(caption, parseMode);
  }
}
