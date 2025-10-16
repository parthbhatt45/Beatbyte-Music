const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const Song = require("./models/song");
const User = require("./models/user");
const Artist = require("./models/artist");

const app = express();
app.use(cors());
app.use(express.json());

mongoose
    .connect(process.env.MONGO_URI || "mongodb+srv://parth123:parth123@cluster0.h3qsyzq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error(err));

// REST API: Get all songs
app.get("/api/songs", async (req, res) => {
    const songs = await Song.find({});
    res.json(songs);
});

// REST API: Get all artists
app.get("/api/artists", async (req, res) => {
    const artists = await Artist.find({});
    res.json(artists);
});

// REST API: Get artist by ID
app.get("/api/artists/:id", async (req, res) => {
    try {
        const artist = await Artist.findById(req.params.id);
        if (!artist) {
            return res.status(404).json({ message: "Artist not found" });
        }
        res.json(artist);
    } catch (error) {
        res.status(500).json({ message: "Error fetching artist" });
    }
});

// REST API: Get songs by artist
app.get("/api/artists/:id/songs", async (req, res) => {
    try {
        const artist = await Artist.findById(req.params.id);
        if (!artist) {
            return res.status(404).json({ message: "Artist not found" });
        }

        // Find songs that match the artist name
        const songs = await Song.find({
            artist: { $regex: artist.name, $options: 'i' }
        });
        res.json(songs);
    } catch (error) {
        res.status(500).json({ message: "Error fetching artist songs" });
    }
});

// ------ AUTH MIDDLEWARE ------
function auth(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "No token provided" });
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload;
        next();
    } catch (e) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

// ------ AUTH ROUTES ------

// Register route
app.post("/api/register", async (req, res) => {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)
        return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = new User({ email, passwordHash, name });
    await user.save();

    res.json({ message: "User registered successfully" });
});

// Login route
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
        { userId: user._id, email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({ token, name: user.name, email: user.email });
});

// ------ USER DATA (LIKES & PLAYLISTS) ------
// Get current user's likes and playlists
app.get("/api/me", auth, async (req, res) => {
    const user = await User.findById(req.user.userId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ likedSongs: user.likedSongs || [], playlists: user.playlists || [] });
});

// Toggle like for a song ID
app.post("/api/like", auth, async (req, res) => {
    const { songId } = req.body;
    if (!songId) return res.status(400).json({ message: "songId required" });
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const idx = user.likedSongs.indexOf(String(songId));
    if (idx === -1) user.likedSongs.push(String(songId));
    else user.likedSongs.splice(idx, 1);
    await user.save();
    res.json({ likedSongs: user.likedSongs });
});

// Add a song to a named playlist (creates if not exists)
app.post("/api/playlist/add", auth, async (req, res) => {
    const { playlistName, songId } = req.body;
    if (!playlistName || !songId) return res.status(400).json({ message: "playlistName and songId required" });
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const name = String(playlistName).trim() || "My Playlist";
    let plist = user.playlists.find(p => p.name === name);
    if (!plist) {
        user.playlists.push({ name, songIds: [String(songId)] });
    } else if (!plist.songIds.includes(String(songId))) {
        plist.songIds.push(String(songId));
    }
    await user.save();
    res.json({ playlists: user.playlists });
});

// Remove a song from a named playlist
app.post("/api/playlist/remove", auth, async (req, res) => {
    const { playlistName, songId } = req.body;
    if (!playlistName || !songId) return res.status(400).json({ message: "playlistName and songId required" });
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const plist = user.playlists.find(p => p.name === String(playlistName));
    if (plist) {
        plist.songIds = plist.songIds.filter(id => id !== String(songId));
    }
    await user.save();
    res.json({ playlists: user.playlists });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});