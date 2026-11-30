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

    // Telegram caption max length is 1024 characters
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

    // Fallback: send text message
    return sendTelegramMessage(caption, parseMode);
  } catch (err: any) {
    console.error("sendTelegramPhoto error:", err);
    return sendTelegramMessage(caption, parseMode);
  }
}

export async function notifyNewOrder(order: {
  orderNumber: string;
  customerName?: string;
  phone?: string;
  address?: string;
  email?: string;
  receiptUrl?: string;
  totalAmountToman: number;
  items: Array<{ name: string; quantity: number; priceToman: number }>;
  paymentStatus?: string;
}) {
  const itemsText = order.items
    .map(
      (item, idx) =>
        `   ${idx + 1}. <b>${item.name}</b> (${item.quantity} عدد) - ${new Intl.NumberFormat(
          "fa-IR"
        ).format(item.priceToman)} تومان`
    )
    .join("\n");

  const totalFormatted = new Intl.NumberFormat("fa-IR").format(order.totalAmountToman);
  const rialFormatted = new Intl.NumberFormat("fa-IR").format(order.totalAmountToman * 10);

  const message = `🛍️ <b>سفارش جدید در داروخانه آنلاین AZ Drug Store</b>
━━━━━━━━━━━━━━━━━━━━━
🆔 <b>کد رهگیری سفارش:</b> <code>#${order.orderNumber}</code>
👤 <b>نام مشتری:</b> ${order.customerName || "کاربر مهمان"}
📞 <b>شماره تماس:</b> <code>${order.phone || "ثبت نشده"}</code>
📍 <b>آدرس تحویل:</b> ${order.address || "ثبت نشده"}
${order.email ? `📧 <b>ایمیل:</b> <code>${order.email}</code>\n` : ""}💳 <b>روش پرداخت:</b> کارت به کارت بانکی
🧾 <b>وضعیت فیش:</b> ${order.receiptUrl ? "✅ فیش واریزی پیوست شد (در عکس بالا)" : "در انتظار فیش"}
💰 <b>مبلغ کل فاکتور:</b>
👉 <b>${totalFormatted} تومان</b> (${rialFormatted} ریال)

📦 <b>اقلام سفارش:</b>
${itemsText}

⏰ <b>زمان:</b> ${new Date().toLocaleDateString("fa-IR")} - ${new Date().toLocaleTimeString("fa-IR")}`;

  if (order.receiptUrl) {
    return sendTelegramPhoto(order.receiptUrl, message, "HTML");
  }

  return sendTelegramMessage(message, "HTML");
}

export async function notifyNewPrescription(prescription: {
  phone: string;
  imageUrl: string;
  notes?: string;
}) {
  const message = `🩺 <b>نسخه جدید پزشکی دریافت شد | AZ Drug Store</b>
━━━━━━━━━━━━━━━━━━━━━
📋 <b>کارتابل داروساز:</b> نسخه جدید بیمار آماده بررسی بالینی است.
📞 <b>شماره تماس بیمار:</b> <code>${prescription.phone}</code>
${prescription.notes ? `📝 <b>توضیحات بیمار:</b> ${prescription.notes}\n` : ""}
⏰ <b>زمان ارسال:</b> ${new Date().toLocaleDateString("fa-IR")} - ${new Date().toLocaleTimeString("fa-IR")}`;

  if (prescription.imageUrl) {
    return sendTelegramPhoto(prescription.imageUrl, message, "HTML");
  }

  return sendTelegramMessage(message, "HTML");
}
