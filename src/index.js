export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/explain") {
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 });
      }
      if (!env.GEMINI_API_KEY) {
        return Response.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
      }

      const body = await request.json().catch(() => ({}));
      const prompt = body?.prompt || "Explain this schedule.";

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await res.json();
      return Response.json(data, { status: res.status });
    }

    return env.ASSETS.fetch(request);
  },
};