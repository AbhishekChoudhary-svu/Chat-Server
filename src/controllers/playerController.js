const mongoose = require("mongoose");

const Player =
    require("../models/Player");

const {
    computeChatRank
} = require("../services/chatRankService");

exports.getPlayer =
async (req, res) => {

    try {

        const { userId } =
            req.params;

        if (
            !mongoose.Types.ObjectId.isValid(
                userId
            )
        ) {

            return res
                .status(400)
                .json({
                    error:
                        "Invalid userId."
                });
        }

        const player =
            await Player.findOne({
                userId
            })
            .populate(
                "userId",
                "username displayName"
            )
            .populate(
                "teamId",
                "name"
            )
            .lean();

        if (!player) {

            return res
                .status(404)
                .json({
                    error:
                        "Player not found."
                });
        }

        res.json({

            username:
                player.userId?.username ||
                player.userId?.displayName,

            avatar:
                player.avatar || "",

            inGameRole:
                player.inGameRole,

            isCaptain:
                player.isCaptain,

            team:
                player.teamId?.name || null,

            chatXp:
                player.stats?.chatXp || 0,

            chatRank:
                computeChatRank(
                    player.stats?.chatXp || 0
                ),

            chatMessages:
                player.stats?.chatMessages || 0,

            stats:
                player.stats,

            tournamentHistory:
                player.tournamentHistory,

            isActive:
                player.isActive
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error:
                "Failed to fetch player."
        });
    }
};