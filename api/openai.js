// Vercel serverless proxy for OpenAI Responses API
// Deploy this as its own small Vercel project, e.g. openai-proxy-mjp.vercel.app
//
// File path in the repo:  /api/openai.js
// (Vercel auto-detects this as a serverless function at /api/openai)
//
// The browser sends its OpenAI API key in the Authorization header.
// This proxy forwards the request to OpenAI and adds CORS headers so
// the browser accepts the response. The key is never stored server-side.

export default async function handler(req, res) {
  // ---- CORS ----
  res.setHeader("Access-Control-Allow-Origin", "*"); // or "https://mjpkbs.github.io"
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Authorization header" });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": auth, // pass user's key straight through
      },
      body: JSON.stringify(req.body),
    });

    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    console.error("proxy error:", err);
    return res.status(500).json({ error: err.message || "Proxy error" });
  }
}
