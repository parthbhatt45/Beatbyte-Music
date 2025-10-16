import React, { useState, useEffect } from "react";
import Home from "./Home";
import MusicPlayer from "./MusicPlayer";
import Login from "./Login";
import Register from "./Register";
import logo from "./assets/images/logo.jpg";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("home");
  const [searchText, setSearchText] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [user, setUser] = useState({ name: "User" });
  const [songs, setSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  // Artist and UI states
  const [showArtistSongs, setShowArtistSongs] = useState(false);
  const [artistSongs, setArtistSongs] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState();

  // Liked and playlist states
  const [likedSongs, setLikedSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]); // always an array
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [selectedSongForPlaylist, setSelectedSongForPlaylist] = useState(null);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  // Fetch demo songs and artists
  useEffect(() => {
    fetch("http://localhost:5000/api/songs")
      .then(res => res.json())
      .then(data => {
        const normalized = Array.isArray(data)
          ? data.map((s, idx) => ({ ...s, id: s?.id || s?._id || idx }))
          : [];
        setSongs(normalized);
      })
      .catch(() => setSongs([]));

    fetch("http://localhost:5000/api/artists")
      .then(res => res.json())
      .then(data => {
        const normalized = Array.isArray(data)
          ? data.map((a, idx) => ({ ...a, id: a?.id || a?._id || idx }))
          : [];
        setArtists(normalized);
      })
      .catch(() => setArtists([]));
  }, []);

  // Basic login/register
  const handleLogin = async (data) => {
    setIsLoggedIn(true);
    setShowWelcome(true);
    setUser({ name: data?.name || "User" });
    setActivePage("home");

    // Load user's liked songs and playlists from backend
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setLikedSongs(userData.likedSongs || []);
        setPlaylists(userData.playlists || []);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    }
  };
  const handleLogout = () => {
    setIsLoggedIn(false);
    setShowWelcome(false);
    setUser({ name: "User" });
    localStorage.removeItem("token");
    setActivePage("home");
  };
  const handleRegister = () => setActivePage("login");

  // Nav and search
  const handleSongCardClick = (songIdx) => {
    setCurrentSongIndex(songIdx);
    setActivePage("home");
  };
  const handleArtistCardClick = async (artistName) => {
    try {
      const artist = artists.find(a => a.name === artistName);

      if (artist && artist.id) {
        const response = await fetch(`http://localhost:5000/api/artists/${artist.id}/songs`);
        if (response.ok) {
          const artistSongsData = await response.json();
          setArtistSongs(artistSongsData.slice(0, 6));
        } else {
          const filtered = songs.filter(
            s => s.artist && s.artist.toLowerCase().includes(artistName.toLowerCase())
          );
          setArtistSongs(filtered.slice(0, 6));
        }
      } else {
        const filtered = songs.filter(
          s => s.artist && s.artist.toLowerCase().includes(artistName.toLowerCase())
        );
        setArtistSongs(filtered.slice(0, 6));
      }

      setShowArtistSongs(true);
      setSelectedArtist(artistName);
    } catch (error) {
      console.error("Error fetching artist songs:", error);
      const filtered = songs.filter(
        s => s.artist && s.artist.toLowerCase().includes(artistName.toLowerCase())
      );
      setArtistSongs(filtered.slice(0, 6));
      setShowArtistSongs(true);
      setSelectedArtist(artistName);
    }
  };
  const handleArtistSongClick = (songObj) => {
    const idx = songs.findIndex(s => s.id === songObj.id);
    if (idx !== -1) {
      setCurrentSongIndex(idx);
      setActivePage("home");
    }
  };
  const handleArtistViewExit = () => {
    setShowArtistSongs(false);
    setArtistSongs([]);
    setSelectedArtist(undefined);
  };

  // Like and playlist logic
  const handleLikeSong = async (song) => {
    const songId = song?.id || song?._id || song?.title;
    if (!songId) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ songId })
      });

      if (response.ok) {
        const data = await response.json();
        const updatedLikedSongs = songs.filter(s =>
          data.likedSongs.includes(String(s.id || s._id || s.title))
        );
        setLikedSongs(updatedLikedSongs);
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
      if (!likedSongs.some(s => (s.id || s._id || s.title) === songId)) {
        setLikedSongs([...likedSongs, song]);
      } else {
        setLikedSongs(likedSongs.filter(s => (s.id || s._id || s.title) !== songId));
      }
    }
  };
  const handleAddSongToPlaylist = (song) => {
    setSelectedSongForPlaylist(song);
    setShowPlaylistModal(true);
    setNewPlaylistName("");
  };
  const handleConfirmAddToPlaylist = async () => {
    if (!selectedSongForPlaylist) return;

    try {
      const token = localStorage.getItem("token");
      const songId = selectedSongForPlaylist?.id || selectedSongForPlaylist?._id || selectedSongForPlaylist?.title;
      const playlistName = newPlaylistName.trim() || "My Playlist";

      const response = await fetch("http://localhost:5000/api/playlist/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ playlistName, songId })
      });

      if (response.ok) {
        const data = await response.json();
        // Convert backend format to frontend format
        const updatedPlaylists = data.playlists.map(plist => ({
          name: plist.name,
          songs: songs.filter(s => plist.songIds.includes(String(s.id || s._id || s.title)))
        }));
        setPlaylists(updatedPlaylists);
        setShowPlaylistModal(false);
        setSelectedSongForPlaylist(null);
        setNewPlaylistName("");
      }
    } catch (error) {
      console.error("Failed to add to playlist:", error);
      let updatedPlaylists = [...playlists];
      let name = newPlaylistName.trim() || "My Playlist";
      let idx = updatedPlaylists.findIndex(p => p.name === name);

      if (idx === -1) {
        updatedPlaylists.push({ name, songs: [selectedSongForPlaylist] });
      } else if (
        !updatedPlaylists[idx].songs.some(s => (s.id || s._id || s.title) === (selectedSongForPlaylist.id || selectedSongForPlaylist._id || selectedSongForPlaylist.title))
      ) {
        updatedPlaylists[idx].songs.push(selectedSongForPlaylist);
      }
      setPlaylists(updatedPlaylists);
      setShowPlaylistModal(false);
      setSelectedSongForPlaylist(null);
      setNewPlaylistName("");
    }
  };

  return (
    <div className="App">
      <nav>
        <div className="brand">
          <img src={logo} alt="BeatByte Logo" className="brand-logo" />
          <span className="brand-text">BeatByte</span>
        </div>
        <div className="nav-center">
          <input
            className="search-bar"
            type="text"
            placeholder="Search music, artists, albums..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <ul>
          <li onClick={() => setActivePage("home")}>Home</li>
          <li onClick={() => setActivePage("about")}>About</li>
          <li onClick={() => setActivePage("services")}>Services</li>
          <li onClick={() => setActivePage("contact")}>Contact</li>
          {isLoggedIn && <li onClick={() => setActivePage("liked")}>Liked</li>}
          {isLoggedIn && (
            <li onClick={() => setActivePage("playlists")}>Playlists</li>
          )}
          {isLoggedIn ? (
            <li onClick={handleLogout}>Logout</li>
          ) : (
            <>
              <li onClick={() => setActivePage("login")}>Login</li>
              <li onClick={() => setActivePage("register")}>Register</li>
            </>
          )}
        </ul>
      </nav>
      <main>
        {showWelcome && isLoggedIn && (
          <div className="welcome">
            <h2>Welcome, {user.name}!</h2>
            <p>You have logged in successfully.</p>
            <button onClick={() => setShowWelcome(false)}>Close</button>
          </div>
        )}
        {!showWelcome && activePage === "home" && (
          <>
            <MusicPlayer
              songs={songs}
              currentSongIndex={currentSongIndex}
              setCurrentSongIndex={setCurrentSongIndex}
            />
            <Home
              songs={songs}
              artists={artists}
              onSongCardClick={handleSongCardClick}
              showArtistSongs={showArtistSongs}
              artistSongs={artistSongs}
              selectedArtist={selectedArtist}
              onArtistSongClick={handleArtistSongClick}
              onArtistCardClick={handleArtistCardClick}
              onArtistViewExit={handleArtistViewExit}
              handleLikeSong={isLoggedIn ? handleLikeSong : undefined}
              handleAddSongToPlaylist={isLoggedIn ? handleAddSongToPlaylist : undefined}
              likedSongs={likedSongs}
              isLoggedIn={isLoggedIn}
            />
          </>
        )}
        {!showWelcome && activePage === "liked" && isLoggedIn && (
          <div className="page-content">
            <h1>Liked Songs</h1>
            <div className="scroll-section">
              {likedSongs.length === 0 ? (
                <p>No liked songs yet. Click ♥ to like songs.</p>
              ) : (
                likedSongs.map((song, idx) => (
                  <div
                    key={(song.id || song._id || song.title || "key") + idx}
                    className="scroll-card"
                    style={{ width: 250, display: "inline-block", margin: 10 }}
                    onClick={() =>
                      handleSongCardClick(songs.findIndex((s) => (s.id || s._id || s.title) === (song.id || song._id || song.title)))
                    }
                  >
                    <img src={song.img} alt={song.title} />
                    <h4>{song.title}</h4>
                    <p>{song.artist}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        {!showWelcome && activePage === "playlists" && isLoggedIn && (
          <div className="page-content">
            <h1>Your Playlists</h1>
            <div className="scroll-section">
              {Array.isArray(playlists) && playlists.length === 0 ? (
                <p>No playlists yet. Use the button on songs to add!</p>
              ) : (
                (Array.isArray(playlists) ? playlists : []).map((plist, idx) => (
                  <div
                    key={plist.name}
                    className="playlist-card"
                    style={{ margin: 15, border: "1px solid #333" }}
                  >
                    <h3>{plist.name}</h3>
                    <div style={{ display: "flex", flexWrap: "wrap" }}>
                      {(Array.isArray(plist.songs) ? plist.songs : []).map((song, j) => (
                        <div
                          key={song.id + j}
                          className="scroll-card"
                          style={{ width: 180, margin: "8px" }}
                          onClick={() =>
                            handleSongCardClick(songs.findIndex((s) => (s.id || s._id || s.title) === (song.id || song._id || song.title)))
                          }
                        >
                          <img src={song.img} alt={song.title} />
                          <h4>{song.title}</h4>
                          <p>{song.artist}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        {!showWelcome && activePage === "about" && (
          <div className="page-content">
            <h1>About BeatByte</h1>
            <p>
              BeatByte is a MERN stack based music streaming platform offering listeners and artists unique features.
            </p>
          </div>
        )}
        {!showWelcome && activePage === "services" && (
          <div className="page-content">
            <h1>Our Services</h1>
            <p>Music streaming, playlist creation, AI recommendations, and more.</p>
          </div>
        )}
        {!showWelcome && activePage === "contact" && (
          <div className="page-content">
            <h1>Contact Us</h1>
            <p>
              Email: [support@beatbyte.com](mailto:support@beatbyte.com) <br />
              Phone: 123-456-7890
            </p>
          </div>
        )}
        {!showWelcome && activePage === "register" && !isLoggedIn && (
          <Register onRegister={handleRegister} />
        )}
        {!showWelcome && activePage === "login" && !isLoggedIn && (
          <Login onLogin={handleLogin} />
        )}
      </main>
      {showPlaylistModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Add to Playlist</h3>
            <input
              type="text"
              placeholder="Playlist name"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <div>
              <button className="playlist-btn" onClick={handleConfirmAddToPlaylist}>Add</button>
              <button className="toggle-details" onClick={() => setShowPlaylistModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
