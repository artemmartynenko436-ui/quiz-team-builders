export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ error: "Telegram ещё не настроен." });

  const { nickname, age, experience, tasks, discord } = req.body || {};
  const fields = [nickname, age, experience, tasks, discord];
  if (fields.some(v => typeof v !== "string" || !v.trim()) ||
      nickname.length > 100 || experience.length > 3000 || discord.length > 100 ||
      !["Да", "Нет"].includes(tasks) || !/^\\d+$/.test(age) ||
      Number(age) < 1 || Number(age) > 99) {
    return res.status(400).json({ error: "Проверьте, правильно ли заполнены все поля." });
  }

  const message = [
    "🏗️ НОВОЕ ЗАЯВЛЕНИЕ — СТРОИТЕЛЬ", "",
    `🎮 Никнейм Minecraft: ${nickname.trim()}`,
    `🎂 Возраст: ${age}`, "",
    "🧱 Опыт строителя:", experience.trim(), "",
    `📋 Готов выполнять поручения: ${tasks}`,
    `💬 Discord: ${discord.trim()}`
  ].join("\\n");

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) return res.status(502).json({ error: "Telegram не принял сообщение." });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Ошибка соединения с Telegram." });
  }
}

