export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { subject, lesson, question } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "مفتاح API غير مضبوط في إعدادات الخادم." });
    }

    const userText = question
      ? `سؤال الطالب: ${question}`
      : `المادة: ${subject || "عامة"}\nالدرس: ${lesson || "غير محدد"}\nأعطني شرحًا مبسطًا وقويًا خطوة بخطوة ثم 3 إلى 5 تمارين محددة مبنية على الشرح.`;

    const prompt = `أنت معلم ذكي ومساعد دراسي محترف للطلاب في تطبيق "جدولي".
أجب باللغة العربية بأسلوب واضح، مبسط، وقوي على أي سؤال يطرحه الطالب:
${userText}`;

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await apiRes.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "لم يتم استلام إجابة من النموذج.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "حدث خطأ أثناء الاتصال بالنموذج." });
  }
}