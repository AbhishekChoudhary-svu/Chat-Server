const connectedSockets =
    new Map();

const userSocketMap =
    new Map();

const getRoomMembers =
(room) => {

    return [
        ...connectedSockets.values()
    ].filter(
        user => user.room === room
    );
};

const broadcastRoomPresence =
(
    io,
    room
) => {

    const members =
        getRoomMembers(room).map(
            ({
                username,
                avatar,
                inGameRole,
                isCaptain,
                status,
                chatRank
            }) => ({
                username,
                avatar,
                inGameRole,
                isCaptain,
                status,
                chatRank
            })
        );

    io.to(room).emit(
        "room_presence",
        {
            room,
            members,
            count: members.length
        }
    );
};

module.exports = {
    connectedSockets,
    userSocketMap,
    getRoomMembers,
    broadcastRoomPresence
};