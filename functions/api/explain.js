export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.GEMINI_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Missing GEMINI_API_KEY on server" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const body = await request.json();

    const payload = body?.contents
      ? body
      : {
          contents: [
            {
              parts: [
                {
                  text:
                    body?.prompt ||
                    body?.text ||
                    "اشرح الجدول الدراسي للطالب بإيجاز ووضوح."
                }
              ]
            }
          ]
        };

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await res.text();
    return new Response(data, {
      status: res.status,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Invalid request or upstream error" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}