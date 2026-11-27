const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

async function getChatId() {
  console.log("🔍 Checking Telegram updates for bot: @azdrug_bot ...");
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates`);
    const data = await res.json();
    if (data.ok && data.result.length > 0) {
      const lastMsg = data.result[data.result.length - 1];
      const chat = lastMsg.message?.chat || lastMsg.channel_post?.chat || lastMsg.my_chat_member?.chat;
      if (chat) {
        console.log(`✅ FOUND CHAT ID: ${chat.id} (${chat.first_name || chat.title || chat.username})`);
        return chat.id;
      }
    }
    console.log("⏳ No messages yet in @azdrug_bot. Waiting for user to send /start...");
    return null;
  } catch (err) {
    console.error("Error checking updates:", err);
    return null;
  }
}

getChatId();
