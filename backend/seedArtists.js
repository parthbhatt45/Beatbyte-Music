const mongoose = require("mongoose");
const Artist = require("./models/artist");

// Connect to MongoDB
mongoose
    .connect(process.env.MONGO_URI || "mongodb+srv://parth123:parth123@cluster0.h3qsyzq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error(err));

// Sample artists data
const sampleArtists = [
    {
        name: "Sanam",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Sanam Band - Popular Indian indie band",
        genre: "Indie Pop",
        followers: 2500000,
        topSongs: []
    },
    {
        name: "Arijit Singh",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Playback singer - Bollywood's most loved voice",
        genre: "Bollywood",
        followers: 15000000,
        topSongs: []
    },
    {
        name: "Shreya Ghoshal",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Playback singer - Melodious voice of Indian cinema",
        genre: "Bollywood",
        followers: 12000000,
        topSongs: []
    },
    {
        name: "A. R. Rahman",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Composer & singer - Oscar-winning music director",
        genre: "Film Music",
        followers: 8000000,
        topSongs: []
    },
    {
        name: "Rekha Bhardwaj",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Soulful playback singer - Known for her unique voice",
        genre: "Bollywood",
        followers: 3000000,
        topSongs: []
    },
    {
        name: "Sunidhi Chauhan",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Playback singer - Versatile voice of Bollywood",
        genre: "Bollywood",
        followers: 6000000,
        topSongs: []
    },
    {
        name: "KK",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Playback singer - Legendary voice of Indian music",
        genre: "Bollywood",
        followers: 5000000,
        topSongs: []
    },
    {
        name: "Neha Kakkar",
        imgSrc: "/assets/images/artist1.jpeg",
        description: "Playback singer - Energetic voice of modern Bollywood",
        genre: "Bollywood",
        followers: 7000000,
        topSongs: []
    }
];

// Function to seed artists
async function seedArtists() {
    try {
        // Clear existing artists
        await Artist.deleteMany({});
        console.log("Cleared existing artists");

        // Insert sample artists
        const insertedArtists = await Artist.insertMany(sampleArtists);
        console.log(`Inserted ${insertedArtists.length} artists`);

        // Display inserted artists
        insertedArtists.forEach(artist => {
            console.log(`- ${artist.name} (${artist.genre})`);
        });

        process.exit(0);
    } catch (error) {
        console.error("Error seeding artists:", error);
        process.exit(1);
    }
}

// Run the seed function
seedArtists();
