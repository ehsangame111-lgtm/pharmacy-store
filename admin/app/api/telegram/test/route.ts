import { NextRequest, NextResponse } from "next/server";
import { sendTelegramMessage, getLatestChatId } from "@/lib/telegram";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

function updateEnvFile(filePath: string, chatId: string | number) {
  try {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, "utf-8");
      if (content.includes("TELEGRAM_CHAT_ID=")) {
        content = content.replace(/TELEGRAM_CHAT_ID=".*"/, `TELEGRAM_CHAT_ID="${chatId}"`);
      } else {
        content += `\nTELEGRAM_CHAT_ID="${chatId}"\n`;
      }
      fs.writeFileSync(filePath, content, "utf-8");
    }
  } catch (e) {
    console.error("Could not write env file:", filePath, e);
  }
}

export async function GET() {
  try {
    const chatId = await getLatestChatId();

    if (!chatId) {
      return NextResponse.json({
        success: false,
        message:
          "هنوز پیامی در بات تلگرام دریافت نشده است. لطفاً ابتدا در تلگرام وارد ربات شوید: t.me/azdrug_bot و دکمه Start را لمس کنید یا یک پیام مانند «سلام» بفرستید.",
        bot: "@azdrug_bot",
        botUrl: "https://t.me/azdrug_bot",
      });
    }

    // Persist discovered chat ID in all .env files
    const rootEnv = path.resolve(process.cwd(), "..", ".env");
    const localEnv = path.resolve(process.cwd(), ".env");
    const storeEnv = path.resolve(process.cwd(), "..", "storefront", ".env");
    updateEnvFile(rootEnv, chatId);
    updateEnvFile(localEnv, chatId);
    updateEnvFile(storeEnv, chatId);
    process.env.TELEGRAM_CHAT_ID = String(chatId);

    const testMessage = `🤖 <b>تست موفقیت‌آمیز بات تلگرام AZ Drug Store!</b>
━━━━━━━━━━━━━━━━━━━━━
✅ ارتباط میان سیستم سفارشات داروخانه و تلگرام با موفقیت برقرار شد.
🆔 <b>شناسه چت (Chat ID):</b> <code>${chatId}</code>
⏰ <b>زمان تست:</b> ${new Date().toLocaleDateString("fa-IR")} - ساعت ${new Date().toLocaleTimeString("fa-IR")}

🔔 از این پس تمامی سفارش‌های جدید مشتریان و نسخه‌های ارسالی بیماران با تمام مشخصات، اقلام و مبالغ به صورت خودکار به این چت ارسال خواهند شد.
━━━━━━━━━━━━━━━━━━━━━
💊 <b>AZ Drug Store Pharmacy Platform</b>
🌐 <a href="http://localhost:3001">ورود به پنل مدیریت</a>`;

    const sendRes = await sendTelegramMessage(testMessage, "HTML");

    return NextResponse.json({
      success: sendRes.success,
      chatId,
      result: sendRes.result,
      message: `پیام تست با موفقیت به تلگرام شما با چت‌آیدی ${chatId} ارسال شد!`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
