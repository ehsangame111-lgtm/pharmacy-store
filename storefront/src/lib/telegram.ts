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
${order.email ? `📧 <b>ایمیل:</b> <code>${order.email}</code>\n` : ""}💳 <b>روش پرداخت:</b> کارت به کارت (بانک تجارت - علی طالع زاده)
${order.receiptUrl ? `🧾 <b>تصویر فیش واریزی:</b> <a href="${order.receiptUrl}">مشاهده فیش واریزی در کلودفلر</a>\n` : "🧾 <b>فیش واریزی:</b> در انتظار ارسال فیش\n"}💰 <b>مبلغ کل فاکتور:</b>
👉 <b>${totalFormatted} تومان</b> (${rialFormatted} ریال)

📦 <b>اقلام سفارش داده شده:</b>
${itemsText}

⏰ <b>زمان ثبت سفارش:</b> ${new Date().toLocaleDateString("fa-IR")} - ساعت ${new Date().toLocaleTimeString("fa-IR")}
━━━━━━━━━━━━━━━━━━━━━
👨‍⚕️ <b>سیستم انبارداری و ارسال دارو:</b>
🔗 <a href="http://localhost:3001">ورود به پنل مدیریت و تایید فاکتور</a>`;

  return sendTelegramMessage(message, "HTML");
}

export async function notifyNewPrescription(prescription: {
  phone: string;
  imageUrl: string;
  notes?: string;
}) {
  const message = `🩺 <b>نسخه جدید پزشکی دریافت شد | AZ Drug Store</b>
━━━━━━━━━━━━━━━━━━━━━
📋 <b>کارتابل دکتر داروساز:</b> نسخه جدید بیمار آماده بررسی بالینی است.
📞 <b>شماره تماس بیمار:</b> <code>${prescription.phone}</code>
${prescription.notes ? `📝 <b>توضیحات بیمار:</b> ${prescription.notes}\n` : ""}
📸 <b>لینک فایل نسخه (Cloudflare R2):</b>
<a href="${prescription.imageUrl}">مشاهده عکس باکیفیت نسخه</a>

⏰ <b>زمان ارسال:</b> ${new Date().toLocaleDateString("fa-IR")} - ساعت ${new Date().toLocaleTimeString("fa-IR")}
━━━━━━━━━━━━━━━━━━━━━
👨‍⚕️ <b>جهت بررسی، تأیید یا رد نسخه کلیک کنید:</b>
🔗 <a href="http://localhost:3001">ورود به کارتابل داروساز (Port 3001)</a>`;

  return sendTelegramMessage(message, "HTML");
}
