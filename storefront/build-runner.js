const { spawn } = require('child_process');

async function sendTelegram(text) {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
      console.log('Telegram reporting skipped: no token or chatId in env');
      return;
    }
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.slice(0, 4000),
      })
    });
    console.log('Telegram report sent successfully.');
  } catch (e) {
    console.error('Telegram notification failed:', e.message);
  }
}

function run(commandStr) {
  return new Promise((resolve, reject) => {
    console.log(`> Executing: ${commandStr}`);
    let output = '';
    const proc = spawn(commandStr, { shell: true, stdio: ['inherit', 'pipe', 'pipe'] });

    proc.stdout.on('data', (d) => {
      process.stdout.write(d);
      output += d.toString();
    });
    proc.stderr.on('data', (d) => {
      process.stderr.write(d);
      output += d.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(output);
      } else {
        reject(new Error(`Command "${commandStr}" exited with code ${code}\n--- Last Output ---\n${output.slice(-2500)}`));
      }
    });
  });
}

async function main() {
  const name = process.argv[2] || 'Storefront';
  console.log(`=== Starting ${name} Production Build ===`);
  console.log('Node version:', process.version);
  console.log('CWD:', process.cwd());

  try {
    await run('npx prisma generate');
    await run('npx next build');
    console.log(`=== ${name} Build Succeeded! ===`);
    await sendTelegram(`✅ Netlify ${name} Build Succeeded!`);
  } catch (err) {
    console.error(`=== ${name} Build Failed ===`);
    console.error(err.message);
    await sendTelegram(`❌ Netlify ${name} Build Failed!\n${err.message}`);
    process.exit(1);
  }
}

main();
