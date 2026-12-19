
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({
      error: "Telegram не настроен"
    });
  }

  const {
    nickname,
    age,
    experience,
    ready,
    discord
  } = req.body || {};

  const fields = [nickname, age, experience, ready, discord];

  if (
    fields.some(v => typeof v !== "string" || !v.trim()) ||
    nickname.length > 150 ||
    experience.length > 3000 ||
    discord.length > 150
  ) {
    return res.status(400).json({
      error: "Проверьте, правильно ли заполнены все поля."
    });
  }

  const esc = s => String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const message = [
    "🏗 <b>НОВОЕ ЗАЯВЛЕНИЕ — СТРОИТЕЛИ</b>",
    "",
    `🎮 <b>Никнейм:</b> ${esc(nickname)}`,
    `🎂 <b>Возраст:</b> ${esc(age)}`,
    `🏰 <b>Опыт строителя:</b>\n${esc(experience)}`,
    `⚒️ <b>Готов выполнять поручения:</b> ${esc(ready)}`,
    `💬 <b>Discord:</b> ${esc(discord)}`
  ].join("\n");

  try {
    const tg = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML"
        })
      }
    );

    const result = await tg.json();

    if (!tg.ok || !result.ok) {
      return res.status(502).json({
        error: "Telegram не принял сообщение."
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({
      error: "Ошибка соединения с Telegram."
    });
  }
}


