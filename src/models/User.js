const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
    username: String,

    displayName: String,

    email: String
},
{
    strict: false,
    timestamps: true
});

module.exports =
mongoose.models.User ||
mongoose.model("User", userSchema);