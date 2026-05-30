const Message = require("../models/Message");

const purgeOldMessages =
async () => {

    try {

        const cutoff =
            new Date(
                Date.now() -
                24 * 60 * 60 * 1000
            );

        const result =
            await Message.deleteMany({
                timestamp: {
                    $lt: cutoff
                }
            });

        if (result.deletedCount > 0) {

            console.log(
                `🧹 Purged ${result.deletedCount} old messages`
            );
        }

    } catch (err) {

        console.error(
            "Purge Error:",
            err
        );
    }
};

module.exports = purgeOldMessages;