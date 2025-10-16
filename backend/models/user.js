const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    likedSongs: { type: [String], default: [] },
    playlists: {
        type: [
            new mongoose.Schema(
                {
                    name: { type: String, required: true },
                    songIds: { type: [String], default: [] },
                },
                { _id: false }
            ),
        ],
        default: [],
    },
});

module.exports = mongoose.model("User", UserSchema);
