const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
{
    playerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
        required: true
    },

    username: {
        type: String,
        required: true,
        trim: true,
        maxlength: 32
    },

    avatar: {
        type: String,
        default: ""
    },

    inGameRole: {
        type: String,
        default: ""
    },

    isCaptain: {
        type: Boolean,
        default: false
    },

    chatRank: {
        type: String,
        default: "Rookie"
    },

    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },

    room: {
        type: String,
        default: "global",
        index: true
    },

    replyTo: {

        messageId: {
            type: String,
            default: ""
        },

        username: {
            type: String,
            default: ""
        },

        text: {
            type: String,
            default: ""
        },

        avatar: {
            type: String,
            default: ""
        }
    },

    reactions: {
        type: Map,
        of: [String],
        default: {}
    },

    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    }

});

module.exports =
mongoose.models.Message ||
mongoose.model("Message", messageSchema);