const Player = require("../models/Player");

const {
    computeChatRank
} = require("../services/chatRankService");

exports.getLeaderboard =
async (req, res) => {

    try {

        const top =
            await Player.find({
                "stats.chatXp": {
                    $gt: 0
                }
            })
            .populate(
                "userId",
                "username displayName"
            )
            .sort({
                "stats.chatXp": -1
            })
            .limit(20)
            .select(
                "userId avatar inGameRole isCaptain stats tournamentHistory -_id"
            )
            .lean();

        res.json(

            top.map(player => ({

                username:
                    player.userId?.username ||
                    player.userId?.displayName ||
                    "Unknown",

                avatar:
                    player.avatar || "",

                inGameRole:
                    player.inGameRole,

                isCaptain:
                    player.isCaptain,

                chatXp:
                    player.stats?.chatXp || 0,

                chatRank:
                    computeChatRank(
                        player.stats?.chatXp || 0
                    ),

                chatMessages:
                    player.stats?.chatMessages || 0,

                kills:
                    player.stats?.kills || 0,

                winRate:
                    player.stats?.winRate || 0,

                tournaments:
                    player.tournamentHistory?.length || 0
            }))
        );

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error:
                "Failed to fetch leaderboard."
        });
    }
};