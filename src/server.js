require("dotenv").config();

const http = require("http");
const app = require("./app");

const server = http.createServer(app);

require("./config/socket")(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`🚀 Server Running On Port ${PORT}`);
});