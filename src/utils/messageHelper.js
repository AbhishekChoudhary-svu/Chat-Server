const toMsgPayload =
(msgDoc) => {

    const obj =
        typeof msgDoc.toObject === "function"
            ? msgDoc.toObject()
            : { ...msgDoc };

    if (
        obj.reactions instanceof Map
    ) {

        obj.reactions =
            Object.fromEntries(
                obj.reactions
            );
    }
    else if (
        !obj.reactions ||
        typeof obj.reactions !== "object"
    ) {

        obj.reactions = {};
    }

    return obj;
};

module.exports = {
    toMsgPayload
};