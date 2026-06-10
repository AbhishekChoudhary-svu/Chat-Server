// src/services/notificationEmitter.js
const crypto = require("crypto")

function registerNotificationEmitter(app, io) {
  app.post("/internal/notify", (req, res) => {
    const secret   = process.env.INTERNAL_NOTIFY_SECRET
    const incoming = req.headers["x-internal-secret"]

    if (!secret || !incoming) {
      return res.status(401).json({ error: "Missing secret" })
    }

    const a = Buffer.from(secret,   "utf8")
    const b = Buffer.from(incoming, "utf8")

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: "Unauthorized" })
    }

    const { userId, notification } = req.body
    if (!userId || !notification) {
      return res.status(400).json({ error: "userId and notification required" })
    }

    io.to(`user:${userId}`).emit("notification", notification)
    console.log(`[notify] → user:${userId} | type: ${notification.type}`)
    return res.status(200).json({ success: true })
  })
}

module.exports = { registerNotificationEmitter }