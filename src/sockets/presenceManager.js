// src/sockets/presenceManager.js
const connectedSockets = new Map()
const userSocketMap    = new Map()

const getRoomMembers = (room) => {
  return [...connectedSockets.values()].filter((u) => u.room === room)
}

const broadcastRoomPresence = (io, room) => {
  const members = getRoomMembers(room).map(
    ({ username, avatar, inGameRole, isCaptain, status, chatRank }) => ({
      username, avatar, inGameRole, isCaptain, status, chatRank,
    })
  )
  io.to(room).emit("room_presence", { room, members, count: members.length })
}

// Called for every new socket connection from config/socket.js
// Just joins the personal notification room — everything else is in chatSocket.js
const registerPresenceHandlers = (io, socket) => {
  const userId = socket.user?._id?.toString()
  if (userId) {
    socket.join(`user:${userId}`)
    console.log(`[presence] joined room user:${userId}`)
  }
  // No disconnect handler here — chatSocket.js owns that
}

module.exports = {
  connectedSockets,
  userSocketMap,
  getRoomMembers,
  broadcastRoomPresence,
  registerPresenceHandlers,
}