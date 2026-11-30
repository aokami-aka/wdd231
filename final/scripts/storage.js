const STORAGE_KEY = "cinescope-watchlist";

/**
 * Retrieve saved titles from localStorage.
 */
export function getWatchlist() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        console.error("Could not read watchlist:", error);
        return [];
    }
}

/**
 * Check whether a title is already saved.
 */
export function isInWatchlist(id, type) {
    return getWatchlist().some(
        item => item.id === id && item.type === type
    );
}

/**
 * Add a title to the watchlist.
 */
export function addToWatchlist(title, type) {
    const watchlist = getWatchlist();

    const alreadySaved = watchlist.some(
        item => item.id === title.id && item.type === type
    );

    if (alreadySaved) return false;

    watchlist.push({
        id: title.id,
        type,
        name: title.title || title.name,
        poster_path: title.poster_path,
        overview: title.overview,
        release_date: title.release_date || title.first_air_date,
        vote_average: title.vote_average,
        genre_ids: title.genre_ids || [],
        saved_at: Date.now()
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));

    return true;
}

/**
 * Remove a title from the watchlist.
 */
export function removeFromWatchlist(id, type) {
    const updatedWatchlist = getWatchlist().filter(
        item => !(item.id === id && item.type === type)
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWatchlist));

    return updatedWatchlist;
}
