const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Last.fm API configuration
const LAST_FM_API_KEY = process.env.API_KEY || "e162755e36334f176f92cf2d9007f9b3";
const BASE_URL = "https://ws.audioscrobbler.com/2.0/";

// Routes
app.get("/api/songs", async (req, res) => {
  const { genre, mood } = req.query;

  if (!genre || !mood) {
    return res.status(400).json({ 
      error: "Both genre and mood parameters are required" 
    });
  }

  try {
    // Create requests for both genre and mood
    const genreUrl = `${BASE_URL}?method=tag.gettoptracks&tag=${encodeURIComponent(genre)}&api_key=${LAST_FM_API_KEY}&format=json&limit=15`;
    const moodUrl = `${BASE_URL}?method=tag.gettoptracks&tag=${encodeURIComponent(mood)}&api_key=${LAST_FM_API_KEY}&format=json&limit=15`;

    console.log("Fetching from Last.fm API...");
    
    const [genreResponse, moodResponse] = await Promise.all([
      fetch(genreUrl),
      fetch(moodUrl)
    ]);

    if (!genreResponse.ok || !moodResponse.ok) {
      throw new Error("Last.fm API request failed");
    }

    const genreData = await genreResponse.json();
    const moodData = await moodResponse.json();

    // Process tracks
    const processTracks = (data) => {
      return data.tracks?.track?.map(track => ({
        name: track.name,
        artist: track.artist?.name || "Unknown Artist",
        url: track.url,
        image: track.image?.[2]?.["#text"] || null
      })) || [];
    };

    const genreTracks = processTracks(genreData);
    const moodTracks = processTracks(moodData);

    // Combine and remove duplicates
    const allTracks = [...genreTracks, ...moodTracks];
    const uniqueTracks = allTracks.filter((track, index, self) =>
      index === self.findIndex(t => 
        t.name === track.name && t.artist === track.artist
      )
    ).slice(0, 20); // Limit to 20 songs

    if (uniqueTracks.length === 0) {
      return res.status(404).json({ 
        error: "No songs found. Try different genre/mood combinations." 
      });
    }

    res.json({
      success: true,
      tracks: uniqueTracks,
      count: uniqueTracks.length
    });

  } catch (error) {
    console.error("API Error:", error.message);
    res.status(500).json({ 
      error: "Failed to fetch songs. Please try again later." 
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Song Suggester API is running",
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎵 Song Suggester Server running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});