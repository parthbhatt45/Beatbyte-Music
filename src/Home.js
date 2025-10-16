import React, { useRef } from "react";
import "./App.css";

function ScrollCard({
    title,
    image,
    description,
    onClick,
    onLike,
    liked,
    onAddToPlaylist,
    isLoggedIn,
    detailsLabel,
}) {
    const [showDetails, setShowDetails] = React.useState(false);

    return (
        <div className="scroll-card" onClick={onClick}>
            <img
                src={image}
                alt={title}
                style={{ width: "100%", height: "118px", borderRadius: "7px" }}
            />
            <h4>{title}</h4>
            {isLoggedIn && (
                <div style={{ display: "flex", gap: "8px", margin: "6px 0" }}>
                    <button
                        className={`like-btn${liked ? " liked" : ""}`}
                        style={{ fontSize: "1.3rem", color: liked ? "#e55381" : "#aaa" }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onLike && onLike();
                        }}
                    >
                        ♥
                    </button>
                    <button
                        className="playlist-btn"
                        style={{ fontSize: "1rem", padding: "2px 11px" }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onAddToPlaylist && onAddToPlaylist();
                        }}
                    >
                        Playlist
                    </button>
                </div>
            )}
            <div className="details-block">
                <button
                    className="toggle-details"
                    onClick={(e) => {
                        e.stopPropagation();
                        setShowDetails(!showDetails);
                    }}
                >
                    {detailsLabel || (showDetails ? "Hide Details" : "Show Details")}
                </button>
                {showDetails && <p className="description">{description}</p>}
            </div>
        </div>
    );
}

function ScrollSection({
    title,
    items,
    onCardClick,
    onCardLike,
    onCardAddToPlaylist,
    likedSongs,
    isLoggedIn,
}) {
    const scrollRef = useRef(null);
    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = direction === "left" ? -300 : 300;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
    };

    return (
        <section className="scroll-section">
            <h2>{title}</h2>
            <div className="scroll-wrapper">
                <button className="scroll-btn left" onClick={() => scroll("left")}>
                    &lt;
                </button>
                <div className="scroll-container" ref={scrollRef}>
                    {items.map((item, idx) => {
                        const isSongCard = !!item.title;
                        const isArtistCard = !!item.name && !item.title;
                        const description = isArtistCard
                            ? item.description || item.name
                            : isSongCard
                                ? item.artist || "Unknown Artist"
                                : item.description;
                        const detailsLabel =
                            isArtistCard || isSongCard ? "Artist Details" : undefined;
                        return (
                            <ScrollCard
                                key={
                                    (item.id || item._id || item.title || item.name || "key") +
                                    idx
                                }
                                title={item.title || item.name}
                                image={item.imgSrc || item.img} // Use imgSrc from DB or fallback img prop
                                description={description}
                                onClick={onCardClick ? () => onCardClick(item, idx) : undefined}
                                onLike={onCardLike ? () => onCardLike(item) : undefined}
                                liked={
                                    !!likedSongs.find(
                                        (s) =>
                                            (s.id || s._id || s.title) ===
                                            (item.id || item._id || item.title)
                                    )
                                }
                                onAddToPlaylist={
                                    onCardAddToPlaylist
                                        ? () => onCardAddToPlaylist(item)
                                        : undefined
                                }
                                isLoggedIn={isLoggedIn}
                                detailsLabel={detailsLabel}
                            />
                        );
                    })}
                </div>
                <button className="scroll-btn right" onClick={() => scroll("right")}>
                    &gt;
                </button>
            </div>
        </section>
    );
}

function Home({
    songs,
    artists,
    onSongCardClick,
    showArtistSongs,
    artistSongs,
    selectedArtist,
    onArtistSongClick,
    onArtistCardClick,
    onArtistViewExit,
    handleLikeSong,
    handleAddSongToPlaylist,
    likedSongs,
    isLoggedIn,
}) {
    // Use artists from backend; fallback to static if empty
    const topArtists =
        artists && artists.length > 0
            ? artists
            : [
                {
                    id: 1,
                    name: "Sanam",
                    imgSrc: "/images/artist1.jpeg",
                    description: "Sanam Band",
                },
                {
                    id: 2,
                    name: "Parineeti Chopra",
                    imgSrc: "/images/artist2.jpeg",
                    description: "Bollywood artist",
                },
                {
                    id: 3,
                    name: "Rekha Bhardwaj",
                    imgSrc: "/images/artist3.jpeg",
                    description: "Soulful playback singer",
                },
                {
                    id: 4,
                    name: "Arijit Singh",
                    imgSrc: "/images/artist4.jpeg",
                    description: "Top male playback singer",
                },
                {
                    id: 5,
                    name: "Neha Kakkar",
                    imgSrc: "/images/artist5.jpeg",
                    description: "Popular party-hit singer",
                },
                {
                    id: 6,
                    name: "Amit Trivedi",
                    imgSrc: "/images/artist6.jpeg",
                    description: "Music composer & singer",
                },
                {
                    id: 7,
                    name: "Shreya Ghoshal",
                    imgSrc: "/images/artist7.jpeg",
                    description: "Award-winning female playback singer",
                },
                {
                    id: 8,
                    name: "KK (Krishnakumar Kunnath)",
                    imgSrc: "/images/artist8.jpeg",
                    description: "Versatile playback singer",
                },
            ];

    return (
        <div className="home-content">
            {showArtistSongs ? (
                <div className="artist-songs-section">
                    <div style={{ display: "flex", alignItems: "center", margin: "1rem 0" }}>
                        <h2 style={{ marginRight: "1em" }}>
                            Songs by {selectedArtist}
                        </h2>
                        <button onClick={onArtistViewExit} style={{ fontSize: "1.2rem" }}>
                            Close
                        </button>
                    </div>
                    <ScrollSection
                        title=""
                        items={artistSongs}
                        onCardClick={onArtistSongClick}
                        onCardLike={isLoggedIn ? handleLikeSong : undefined}
                        onCardAddToPlaylist={isLoggedIn ? handleAddSongToPlaylist : undefined}
                        likedSongs={likedSongs}
                        isLoggedIn={isLoggedIn}
                    />
                </div>
            ) : (
                <>
                    <ScrollSection
                        title="Top Songs"
                        items={songs}
                        onCardClick={(song, idx) => onSongCardClick(idx)}
                        onCardLike={isLoggedIn ? handleLikeSong : undefined}
                        onCardAddToPlaylist={isLoggedIn ? handleAddSongToPlaylist : undefined}
                        likedSongs={likedSongs}
                        isLoggedIn={isLoggedIn}
                    />
                    <ScrollSection
                        title="Top Artists"
                        items={topArtists}
                        onCardClick={(_, idx) => onArtistCardClick(topArtists[idx].name)}
                        likedSongs={[]} // no like/playlist for artists
                        isLoggedIn={false}
                    />
                </>
            )}
        </div>
    );
}

export default Home;
