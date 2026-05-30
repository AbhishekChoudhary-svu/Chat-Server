const { Server } = require("socket.io");

module.exports = (server) => {

    const io = new Server(server, {
        cors: {
            origin:
                process.env.ALLOWED_ORIGINS.split(","),
            methods: ["GET", "POST"],
            credentials: true
        },

        pingTimeout: 20000,
        pingInterval: 10000
    });

    require("../sockets/chatSocket")(io);
};