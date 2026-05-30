const router =
    require("express").Router();

const {
    getPlayer
} = require(
    "../controllers/playerController"
);

router.get(
    "/player/:userId",
    getPlayer
);

module.exports = router;