const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let keys = [];

// Generate key
app.post("/generate", (req, res) => {
  const { prefix = "KEY", hours = 12 } = req.body;

  const key = prefix + "-" + Math.random().toString(36).substring(2, 8).toUpperCase();
  const expiresAt = Date.now() + hours * 60 * 60 * 1000;

  keys.push({ key, expiresAt, deviceId: null });

  res.json({ key, expiresAt });
});

// Verify key
app.post("/verify", (req, res) => {
  const { key, deviceId } = req.body;

  const found = keys.find(k => k.key === key);

  if (!found) return res.json({ success: false, message: "Invalid Key" });

  if (Date.now() > found.expiresAt)
    return res.json({ success: false, message: "Expired Key" });

  if (!found.deviceId) {
    found.deviceId = deviceId;
    return res.json({ success: true, message: "Activated" });
  }

  if (found.deviceId !== deviceId)
    return res.json({ success: false, message: "Device Locked" });

  return res.json({ success: true, message: "Valid Key" });
});

app.listen(3000, () => console.log("Server running on port 3000"));
