const cors = require("cors");

const ALLOWED_ORIGINS =
(
    process.env.ALLOWED_ORIGINS ||
    "http://localhost:3000"
).split(",");

module.exports = cors({
    origin: (origin, cb) => {
        if (!origin || ALLOWED_ORIGINS.includes(origin))
            return cb(null, true);

        cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST"]
});