const Player = require("../models/Player");
const User = require("../models/User");
const Message = require("../models/Message");

const sanitize = require("../utils/sanitize");

const { toMsgPayload } = require("../utils/messageHelper");

const awardChatXP = require("../services/xpService");

const { computeChatRank } = require("../services/chatRankService");

const {
  connectedSockets,
  userSocketMap,
  broadcastRoomPresence,
} = require("./presenceManager");

module.exports = (io) => {
  io.on(
    "connection",
    (socket) => {
      console.log(`Connected: ${socket.id}`);

      // ====================================
      // JOIN ROOM
      // ====================================

      socket.on(
        "join",
        async ({ userId, room = "global", status = "online" }) => {
          if (!userId) return;

          try {
            const player = await Player.findOne({
              userId,
            }).lean();

            if (!player) {
              socket.emit("error_event", {
                message: "Player profile not found.",
              });

              return;
            }

            const user = await User.findById(userId).lean();

            const username =
              user?.username ||
              user?.displayName ||
              `Player_${String(userId).slice(-4)}`;

            const avatar = player.avatar || "";

            const cleanRoom = sanitize(room).slice(0, 32) || "global";

            const chatRank = computeChatRank(player.stats?.chatXp || 0);

            socket.join(cleanRoom);

            connectedSockets.set(socket.id, {
              playerId: String(player._id),

              userId: String(userId),

              username,

              avatar,

              inGameRole: player.inGameRole,

              isCaptain: player.isCaptain,

              chatRank,

              room: cleanRoom,

              status,
            });

            userSocketMap.set(String(userId), socket.id);

            // ====================
            // LOAD CHAT HISTORY
            // ====================

            const rawHistory = await Message.find({
              room: cleanRoom,
            })
              .sort({
                timestamp: -1,
              })
              .limit(50)
              .lean();

            const missingAvatarIds = [
              ...new Set(
                rawHistory
                  .filter((msg) => !msg.avatar)
                  .map((msg) => String(msg.playerId)),
              ),
            ];

            let avatarMap = {};

            if (missingAvatarIds.length > 0) {
              const players = await Player.find({
                _id: {
                  $in: missingAvatarIds,
                },
              })
                .select("_id avatar inGameRole isCaptain stats")
                .lean();

              for (const player of players) {
                avatarMap[String(player._id)] = {
                  avatar: player.avatar || "",

                  inGameRole: player.inGameRole || "",

                  isCaptain: player.isCaptain || false,

                  chatRank: computeChatRank(player.stats?.chatXp || 0),
                };
              }
            }

            const history = rawHistory.reverse().map((msg) => {
              const pid = String(msg.playerId);

              if (!msg.avatar && avatarMap[pid]) {
                msg.avatar = avatarMap[pid].avatar;

                msg.inGameRole = msg.inGameRole || avatarMap[pid].inGameRole;

                msg.isCaptain = msg.isCaptain || avatarMap[pid].isCaptain;

                msg.chatRank = msg.chatRank || avatarMap[pid].chatRank;
              }

              if (msg.reactions instanceof Map) {
                msg.reactions = Object.fromEntries(msg.reactions);
              } else if (!msg.reactions) {
                msg.reactions = {};
              }

              return msg;
            });

            socket.emit("history", {
              room: cleanRoom,

              messages: history,
            });

            // ====================
            // PLAYER PROFILE
            // ====================

            socket.emit("player_profile", {
              playerId: String(player._id),

              username,

              avatar,

              inGameRole: player.inGameRole,

              isCaptain: player.isCaptain,

              chatRank,

              chatXp: player.stats?.chatXp || 0,

              chatMessages: player.stats?.chatMessages || 0,

              stats: player.stats,

              tournamentHistory: player.tournamentHistory,
            });

            broadcastRoomPresence(io, cleanRoom);

            io.to(cleanRoom).emit("system_event", {
              type: "join",

              username,

              avatar,

              inGameRole: player.inGameRole,

              isCaptain: player.isCaptain,

              chatRank,

              room: cleanRoom,

              timestamp: new Date(),
            });

            io.emit("user_count_update", io.engine.clientsCount);

            console.log(`👤 ${username} joined [${cleanRoom}]`);
          } catch (err) {
            console.error("Join Error:", err);
          }
        },
      );

      // ====================================
      // SEND MESSAGE
      // ====================================

      socket.on("send_message", async ({ text, replyTo = null }) => {
        const user = connectedSockets.get(socket.id);

        if (!user) return;

        const clean = sanitize(text);

        if (!clean) return;

        try {
          // ====================
          // REPLY SNAPSHOT
          // ====================

          let replySnapshot = {
            messageId: "",
            username: "",
            text: "",
            avatar: "",
          };

          if (replyTo && replyTo.messageId) {
            const parent = await Message.findById(replyTo.messageId).lean();

            if (parent) {
              replySnapshot = {
                messageId: String(parent._id),

                username: parent.username,

                text: parent.text.slice(0, 100),

                avatar: parent.avatar || "",
              };
            }
          }

          // ====================
          // SAVE MESSAGE
          // ====================

          const msg = await Message.create({
            playerId: user.playerId,

            username: user.username,

            avatar: user.avatar,

            inGameRole: user.inGameRole,

            isCaptain: user.isCaptain,

            chatRank: user.chatRank,

            text: clean,

            room: user.room,

            replyTo: replySnapshot,
          });

          io.to(user.room).emit("receive_message", toMsgPayload(msg));

          // ====================
          // REPLY NOTIFICATION
          // ====================

          if (replySnapshot.messageId) {
            const parentMsg = await Message.findById(
              replySnapshot.messageId,
            ).lean();

            const parentPlayer = parentMsg
              ? await Player.findById(parentMsg.playerId).lean()
              : null;

            if (parentPlayer && String(parentPlayer.userId) !== user.userId) {
              const targetSocket = userSocketMap.get(
                String(parentPlayer.userId),
              );

              if (targetSocket) {
                io.to(targetSocket).emit("reply_notification", {
                  fromUsername: user.username,

                  fromAvatar: user.avatar,

                  previewText: clean.slice(0, 60),

                  messageId: String(msg._id),

                  room: user.room,
                });
              }
            }
          }

          // ====================
          // XP SYSTEM
          // ====================

          const xpResult = await awardChatXP(user.playerId, 1);

          if (xpResult) {
            if (xpResult.rankUp) {
              const current = connectedSockets.get(socket.id);

              if (current) {
                current.chatRank = xpResult.newRank;

                connectedSockets.set(socket.id, current);
              }
            }

            socket.emit("xp_update", xpResult);

            // ====================
            // RANK UP EVENT
            // ====================

            if (xpResult.rankUp) {
              io.to(user.room).emit("system_event", {
                type: "rank_up",

                username: user.username,

                newRank: xpResult.newRank,

                timestamp: new Date(),
              });
            }
          }
        } catch (err) {
          console.error("Message Error:", err);

          socket.emit("error_event", {
            message: "Failed to send message.",
          });
        }
      });

      // ====================================
      // REACT
      // ====================================

      socket.on("react", async ({ messageId, emoji }) => {
        const user = connectedSockets.get(socket.id);

        if (!user || !messageId || !emoji) return;

        const ALLOWED = ["🔥", "💀", "👏", "😂", "❤️", "🎯", "💯", "👍"];

        if (!ALLOWED.includes(emoji)) return;

        try {
          const msg = await Message.findById(messageId);

          if (!msg || msg.room !== user.room) return;

          const current = msg.reactions.get(emoji) || [];

          const index = current.indexOf(user.username);

          const isAdd = index === -1;

          if (isAdd) {
            current.push(user.username);

            msg.reactions.set(emoji, current);
          } else {
            current.splice(index, 1);

            if (current.length === 0) {
              msg.reactions.delete(emoji);
            } else {
              msg.reactions.set(emoji, current);
            }
          }

          await msg.save();

          io.to(user.room).emit("reaction_update", {
            messageId,
            reactions: Object.fromEntries(msg.reactions),
          });
        } catch (err) {
          console.error("Reaction Error:", err);
        }
      });

      // ====================================
      // DELETE MESSAGE
      // ====================================

      socket.on("delete_message", async ({ messageId }) => {
        const user = connectedSockets.get(socket.id);

        if (!user || !messageId) return;

        try {
          const result = await Message.deleteOne({
            _id: messageId,
            playerId: user.playerId,
          });

          if (result.deletedCount === 0) {
            socket.emit("error_event", {
              message: "Message not found or not yours.",
            });

            return;
          }

          io.to(user.room).emit("message_deleted", {
            messageId,
          });
        } catch (err) {
          console.error("Delete Error:", err);
        }
      });

      // ====================================
      // TYPING
      // ====================================

      socket.on("typing", ({ isTyping }) => {
        const user = connectedSockets.get(socket.id);

        if (!user) return;

        socket.to(user.room).emit("display_typing", {
          username: user.username,

          isTyping: !!isTyping,
        });
      });

      // ====================================
      // STATUS
      // ====================================

      socket.on("set_status", ({ status }) => {
        const user = connectedSockets.get(socket.id);

        if (!user) return;

        if (!["online", "away", "in-game"].includes(status)) return;

        user.status = status;

        connectedSockets.set(socket.id, user);

        broadcastRoomPresence(io, user.room);
      });

      // ====================================
      // SWITCH ROOM
      // ====================================

      socket.on("switch_room", async ({ room }) => {
        const user = connectedSockets.get(socket.id);

        if (!user || !room) return;

        const oldRoom = user.room;

        const newRoom = sanitize(room).slice(0, 32) || "global";

        socket.leave(oldRoom);

        socket.join(newRoom);

        user.room = newRoom;

        connectedSockets.set(socket.id, user);

        broadcastRoomPresence(io, oldRoom);

        broadcastRoomPresence(io, newRoom);

        const history = await Message.find({
          room: newRoom,
        })
          .sort({
            timestamp: -1,
          })
          .limit(50)
          .lean();

        socket.emit("history", {
          room: newRoom,
          messages: history.reverse(),
        });
      });

      // ====================================
      // DISCONNECT
      // ====================================

      socket.on("disconnect", () => {
        const user = connectedSockets.get(socket.id);

        if (user) {
          io.to(user.room).emit("system_event", {
            type: "leave",
            username: user.username,

            room: user.room,

            timestamp: new Date(),
          });

          connectedSockets.delete(socket.id);

          userSocketMap.delete(user.userId);

          broadcastRoomPresence(io, user.room);
        }

        io.emit("user_count_update", io.engine.clientsCount);

        console.log(`🚫 Disconnected: ${socket.id}`);
      });
    }, // connection
  ); // io.on
}; // module.exports
