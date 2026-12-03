const MODEL = "gemini-3.1-flash-lite";

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const { prompt } = await req.json();
  if (typeof prompt !== "string" || prompt.length > 6000)
    return new Response("Bad request", { status: 400 });

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt + "\n\nReply with JSON only." }] }],
        generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1500 },
      }),
    }
  );
  if (!r.ok) return new Response("Upstream error", { status: 502 });

  const d = await r.json();
  const text = (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  return new Response(text, { headers: { "content-type": "application/json" } });
};
