const mongoose = require("mongoose");

const ArtistSchema = new mongoose.Schema({
    name: { type: String, required: true },                  // Artist name
    imgSrc: { type: String, required: true },                // Path to artist image
    description: { type: String, required: true },           // Short bio or role
    genre: { type: String, default: "Unknown" },             // Main genre/category
    followers: { type: Number, default: 0 },                 // Follower/user count
    topSongs: [{ type: String }],                            // Array of top song IDs or names
    createdAt: { type: Date, default: Date.now }             // When added to DB
});

// Export with model name "Artist"
module.exports = mongoose.model("Artist", ArtistSchema);
