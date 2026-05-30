const CHAT_RANKS = [
    "Rookie",
    "Soldier",
    "Elite",
    "Veteran",
    "Legend",
    "Ghost"
];

const XP_THRESHOLDS = [
    0,
    100,
    500,
    1500,
    4000,
    10000
];

const computeChatRank = (xp = 0) => {

    for (
        let i = XP_THRESHOLDS.length - 1;
        i >= 0;
        i--
    ) {

        if (xp >= XP_THRESHOLDS[i]) {
            return CHAT_RANKS[i];
        }
    }

    return "Rookie";
};

module.exports = {
    CHAT_RANKS,
    XP_THRESHOLDS,
    computeChatRank
};