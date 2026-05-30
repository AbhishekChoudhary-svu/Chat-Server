const {
    connectedSockets
} = require(
    "../sockets/presenceManager"
);

exports.getRooms =
(req, res) => {

    const roomMap = {};

    for (
        const {
            room,
            username,
            status,
            chatRank,
            inGameRole,
            avatar,
            isCaptain
        }
        of connectedSockets.values()
    ) {

        if (!roomMap[room]) {

            roomMap[room] = {
                room,
                members: []
            };
        }

        roomMap[room]
            .members
            .push({

                username,

                status,

                chatRank,

                inGameRole,

                avatar,

                isCaptain
            });
    }

    res.json(
        Object.values(roomMap)
    );
};