const router =
    require("express").Router();

const {
    getRooms
} = require(
    "../controllers/roomController"
);

router.get(
    "/rooms",
    getRooms
);

module.exports = router;