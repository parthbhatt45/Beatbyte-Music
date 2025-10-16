import React, { useRef, useEffect, useState } from "react";

// Accept _only_ props! No fetching or local index.
function MusicPlayer({ songs, currentSongIndex, setCurrentSongIndex }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef(null);

    const currentSong = songs[currentSongIndex] || {};

    // Sync play/pause
    useEffect(() => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.play();
        } else {
            audioRef.current.pause();
        }
    }, [isPlaying, currentSongIndex, songs]);

    // Progress bar logic
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const handleTimeUpdate = () => {
        const audio = audioRef.current;
        if (!audio) return;
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration || 0);
        setProgress((audio.currentTime / (audio.duration || 1)) * 100);
    };

    const handleSeek = (event) => {
        if (!audioRef.current || duration === 0) return;
        const rect = event.target.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const seekTime = (clickX / rect.width) * duration;
        audioRef.current.currentTime = seekTime;
    };

    const handleNext = () => {
        if (songs.length === 0) return;
        setCurrentSongIndex((prev) => (prev + 1) % songs.length);
        setIsPlaying(false);
        setTimeout(() => setIsPlaying(true), 100);
    };

    const handlePrev = () => {
        if (songs.length === 0) return;
        setCurrentSongIndex((prevIndex) => (prevIndex - 1 + songs.length) % songs.length);
        setIsPlaying(false);
        setTimeout(() => setIsPlaying(true), 100);
    };

    const togglePlayPause = () => setIsPlaying((p) => !p);

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const min = Math.floor(time / 60);
        const sec = Math.floor(time % 60).toString().padStart(2, "0");
        return `${min}:${sec}`;
    };

    if (!songs || songs.length === 0) {
        return (
            <div className="bottom-player">
                <div style={{ width: "100%", textAlign: "center" }}>Loading songs...</div>
            </div>
        );
    }

    return (
        <div className="bottom-player">
            <div className="player-info">
                <img
                    src={currentSong.img}
                    alt={currentSong.title}
                    className="player-albumart"
                />
                <div>
                    <div className="player-title">{currentSong.title}</div>
                    <div className="player-artist">{currentSong.artist}</div>
                </div>
            </div>
            <div className="player-center">
                <div className="player-controls">
                    <button className="player-btn" onClick={handlePrev} title="Previous">
                        &#9194;
                    </button>
                    <button
                        className="player-btn"
                        onClick={togglePlayPause}
                        title={isPlaying ? "Pause" : "Play"}
                    >
                        {isPlaying ? (
                            <span>&#10073;&#10073;</span>
                        ) : (
                            <span>&#9654;</span>
                        )}
                    </button>
                    <button className="player-btn" title="Next" onClick={handleNext}>
                        &#9193;
                    </button>
                </div>
                <div
                    className="player-progress-bar"
                    onClick={handleSeek}
                    title="Seek"
                >
                    <div
                        className="player-progress"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="player-timestamp">
                    <span>{formatTime(currentTime)}</span> /{" "}
                    <span>{formatTime(duration)}</span>
                </div>
                <audio
                    ref={audioRef}
                    src={currentSong.file}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={handleNext}
                    onLoadedMetadata={handleTimeUpdate}
                />
            </div>
            <div className="player-extra" />
        </div>
    );
}

export default MusicPlayer;
