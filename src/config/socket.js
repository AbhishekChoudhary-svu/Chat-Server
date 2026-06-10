// src/config/socket.js
const { Server } = require("socket.io")
const { registerPresenceHandlers } = require("../sockets/presenceManager")
const { registerNotificationEmitter } = require("../services/notificationEmitter")
const app = require("../app")   // ← get app here since server.js won't pass it

module.exports = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.ALLOWED_ORIGINS.split(","),
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 20000,
    pingInterval: 10000,
  })

  // Wire up POST /internal/notify
  registerNotificationEmitter(app, io)

  // Chat handlers (existing)
  require("../sockets/chatSocket")(io)

  // Per-connection: join personal user room for notifications
  io.on("connection", (socket) => {
    registerPresenceHandlers(io, socket)
  })
}