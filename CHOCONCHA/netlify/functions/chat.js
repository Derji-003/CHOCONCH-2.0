export default async function handler(req) {

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { message } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=" + apiKey,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { parts: [{ text: message }] }
        ]
      })
    }
  );

  const data = await response.json();

  return new Response(
    JSON.stringify({
      reply: data.candidates[0].content.parts[0].text
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}
