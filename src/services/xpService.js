const Player = require("../models/Player");

const {
    computeChatRank
} = require("./chatRankService");

const awardChatXP = async (
    playerId,
    amount
) => {

    try {

        const player =
            await Player.findByIdAndUpdate(
                playerId,
                {
                    $inc: {
                        "stats.chatXp": amount,
                        "stats.chatMessages": 1
                    }
                },
                {
                    new: true
                }
            );

        if (!player) {
            return null;
        }

        const newRank =
            computeChatRank(
                player.stats.chatXp
            );

        const rankUp =
            newRank !== player.stats.chatRank;

        if (rankUp) {

            await Player.findByIdAndUpdate(
                playerId,
                {
                    $set: {
                        "stats.chatRank": newRank
                    }
                }
            );
        }

        return {
            xp: player.stats.chatXp,
            newRank,
            rankUp
        };

    } catch (err) {

        console.error(
            "XP Service Error:",
            err
        );

        return null;
    }
};

module.exports = awardChatXP;