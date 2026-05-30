# 🚀 Gaming Chat Server

A real-time multiplayer gaming chat server built with **Node.js**, **Express**, **Socket.IO**, and **MongoDB**.

Designed for gaming communities, esports teams, tournament players, and real-time communication systems.

---

## ✨ Features

### 💬 Real-Time Chat

- Global Chat Rooms
- Custom Chat Rooms
- Instant Message Delivery
- Typing Indicators
- Online Presence Tracking

### 👤 Player Profiles

- Avatar Support
- In-Game Roles
- Team Information
- Captain Status
- Tournament History

### 🏆 Ranking System

- Chat XP System
- Automatic Rank Progression
- Leaderboards
- Rank-Up Notifications

Ranks:

| XP | Rank |
|----|------|
| 0 | Rookie |
| 100 | Soldier |
| 500 | Elite |
| 1500 | Veteran |
| 4000 | Legend |
| 10000 | Ghost |

---

### ❤️ Reactions

Supported Reactions:

- 🔥
- 💀
- 👏
- 😂
- ❤️
- 🎯
- 💯
- 👍

---

### 🔔 Notifications

- Reply Notifications
- Reaction Notifications
- Join Notifications
- Leave Notifications
- Rank-Up Events

---

### 🛡 Security

- Rate Limiting
- CORS Protection
- Input Sanitization
- MongoDB Validation
- Message Length Protection

---

### 🧹 Automatic Cleanup

Messages older than 24 hours are automatically removed.

---

# 📂 Project Structure

```bash
chat-server/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/chat-server.git
```

```bash
cd chat-server
```

---

## Install Dependencies

```bash
npm install
```

---

## Configure Environment

Create:

```bash
.env
```

Example:

```env
PORT=5000

MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatdb

ALLOWED_ORIGINS=http://localhost:3000
```

---

## Start Development Server

```bash
npm run dev
```

---

## Start Production Server

```bash
npm start
```

---

# 🌐 API Endpoints

## Health Check

```http
GET /api/health
```

Response:

```json
{
  "status": "ok"
}
```

---

## Leaderboard

```http
GET /api/leaderboard
```

---

## Player Profile

```http
GET /api/player/:userId
```

---

## Active Rooms

```http
GET /api/rooms
```

---

# 🔌 Socket Events

## Client → Server

### Join Room

```javascript
socket.emit("join", {
  userId,
  room: "global"
});
```

---

### Send Message

```javascript
socket.emit("send_message", {
  text: "Hello World"
});
```

---

### Reply Message

```javascript
socket.emit("send_message", {
  text: "Reply Message",
  replyTo: {
    messageId
  }
});
```

---

### React

```javascript
socket.emit("react", {
  messageId,
  emoji: "🔥"
});
```

---

### Delete Message

```javascript
socket.emit("delete_message", {
  messageId
});
```

---

### Typing

```javascript
socket.emit("typing", {
  isTyping: true
});
```

---

### Status

```javascript
socket.emit("set_status", {
  status: "online"
});
```

---

# 📊 Tech Stack

### Backend

- Node.js
- Express.js
- Socket.IO

### Database

- MongoDB
- Mongoose

### Security

- CORS
- Express Rate Limit

### Environment

- dotenv

---

# 🚀 Deployment

Supports deployment on:

- Render
- Railway
- VPS
- AWS EC2
- DigitalOcean
- Docker
- PM2

---

# 🛠 Future Improvements

- Private Messaging
- Friend System
- Voice Channels
- Media Uploads
- Team Chat
- Tournament Chat Rooms
- Admin Dashboard
- Moderation System
- Redis Caching
- WebSocket Clustering

---

# 🤝 Contributing

Pull requests are welcome.

For major changes, please open an issue first to discuss what you would like to change.

---

# 📄 License

MIT License

---

# ⭐ Support

If you found this project useful:

⭐ Star the repository

🍴 Fork the repository

🐛 Report issues

🚀 Contribute improvements

---

Made with ❤️ using Node.js, Socket.IO and MongoDB.