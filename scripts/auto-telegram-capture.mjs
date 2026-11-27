import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

function updateEnv(envPath, chatId) {
  try {
    if (fs.existsSync(envPath)) {
      let content = fs.readFileSync(envPath, "utf-8");
      if (content.includes("TELEGRAM_CHAT_ID=")) {
        content = content.replace(/TELEGRAM_CHAT_ID=".*"/, `TELEGRAM_CHAT_ID="${chatId}"`);
      } else {
        content += `\nTELEGRAM_CHAT_ID="${chatId}"\n`;
      }
      fs.writeFileSync(envPath, content, "utf-8");
      console.log(`✅ Updated ${envPath} with TELEGRAM_CHAT_ID="${chatId}"`);
    }
  } catch (err) {
    console.error("Error updating env:", err);
  }
}

async function sendWelcome(chatId, userName) {
  const text = `🎉 <b>سلام ${userName} عزیز، مدیر محترم داروخانه AZ Drug Store!</b>
━━━━━━━━━━━━━━━━━━━━━
✅ <b>شناسه چت شما با موفقیت شناسایی و در سیستم ثبت شد:</b>
🆔 <code>${chatId}</code>

🔔 از این لحظه به بعد:
• هر سفارشی که در فروشگاه ثبت شود
• هر نسخه‌ای که بیماران آپلود کنند
بلافاصله با تمام جزئیات، اقلام، قیمت‌ها و شماره تماس بیمار به همین چت ارسال خواهد شد.
━━━━━━━━━━━━━━━━━━━━━
💊 <b>AZ Drug Store Automated System</b>`;

  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
      }),
    });
    console.log("📨 Sent welcome message to Telegram chat:", chatId);
  } catch (e) {
    console.error("Error sending welcome message:", e);
  }
}

console.log("🚀 Telegram Chat ID Auto-Capture is active and listening...");

async function poll() {
  while (true) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?timeout=20`);
      const data = await res.json();
      if (data.ok && data.result.length > 0) {
        const last = data.result[data.result.length - 1];
        const chat =
          last.message?.chat ||
          last.channel_post?.chat ||
          last.my_chat_member?.chat ||
          last.callback_query?.message?.chat;

        if (chat?.id) {
          const chatId = chat.id;
          const name = chat.first_name || chat.title || "مدیر";
          console.log(`🎯 FOUND CHAT ID: ${chatId} (${name})`);

          // Update all env files
          const rootEnv = path.resolve(__dirname, "..", ".env");
          const storeEnv = path.resolve(__dirname, "..", "storefront", ".env");
          const adminEnv = path.resolve(__dirname, "..", "admin", ".env");

          updateEnv(rootEnv, chatId);
          updateEnv(storeEnv, chatId);
          updateEnv(adminEnv, chatId);

          await sendWelcome(chatId, name);
          console.log("🎉 All setup completed successfully! Exiting listener.");
          process.exit(0);
        }
      }
    } catch (err) {
      console.error("Polling error:", err.message);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}

poll();
