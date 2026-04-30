const express        = require("express");
const cors           = require("cors");
const africastalking = require("africastalking");

const app = express();
app.use(cors());
app.use(express.json());

// Africa's Talking setup
const AT = africastalking({
  apiKey:   "atsk_b5d299f283f319b575e7632a4d77dffc1db9220dd1823b89a5f9d9765c30d9c3e47d654b",
  username: "sandbox"
});
const sms = AT.SMS;

// ── HEALTH CHECK ──────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "FinCheck SMS server is running" });
});

// ── UPTIMEROBOT PROXY ─────────────────────────────────
// Browsers can't call UptimeRobot directly (CORS) so we proxy through here
app.post("/uptime", async (req, res) => {
  try {
    const response = await fetch("https://api.uptimerobot.com/v2/getMonitors", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `api_key=u3467999-6008331abb99448af28067b2&format=json&logs=0&response_times=1`
    });
    const data = await response.json();
    res.json(data);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// ── SEND SMS ──────────────────────────────────────────
app.post("/send-sms", async (req, res) => {
  const { phone, serviceName, status, details, userName } = req.body;
  if (!phone || !serviceName) {
    return res.status(400).json({ error: "Missing phone or serviceName" });
  }
  const message =
    `FinCheck Alert!\n` +
    `Hi ${userName || "User"},\n` +
    `Service: ${serviceName}\n` +
    `Status: ${status}\n` +
    `${details}\n` +
    `Time: ${new Date().toLocaleTimeString("en-GB")}\n` +
    `View: kwalecedric.github.io/FinCheck-Cameroon`;
  try {
    const result = await sms.send({ to: [phone], message });
    console.log("SMS sent:", JSON.stringify(result));
    res.json({ success: true, result });
  } catch(error) {
    console.error("SMS error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`FinCheck SMS server running on port ${PORT}`));