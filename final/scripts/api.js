
import { API_KEY, API_BASE_URL } from "./config.js";

/**
 * Fetch data from TMDB.
 * @param {string} endpoint - API endpoint.
 * @param {Object} params - Additional query parameters.
 * @returns {Promise<Object>} Parsed API response.
 */
export async function fetchTMDB(endpoint, params = {}) {
    const url = new URL(`${API_BASE_URL}${endpoint}`);

    url.searchParams.set("api_key", API_KEY);

    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `TMDB request failed: ${response.status} ${response.statusText}`
            );
        }

        return await response.json();

    } catch (error) {
        console.error("Error retrieving TMDB data:", error);
        throw error;
    }
}

/**
 * Retrieve trending movies and television series.
 */
export async function getTrending() {
    return fetchTMDB("/trending/all/week");
}

/**
 * Retrieve popular movies.
 */
export async function getPopularMovies() {
    return fetchTMDB("/movie/popular");
}

/**
 * Retrieve popular television series.
 */
export async function getPopularTV() {
    return fetchTMDB("/tv/popular");
}

/**
 * Retrieve movie genres.
 */
export async function getMovieGenres() {
    return fetchTMDB("/genre/movie/list");
}

/**
 * Retrieve television genres.
 */
export async function getTVGenres() {
    return fetchTMDB("/genre/tv/list");
}

/**
 * Search movies and television series.
 */
export async function searchTitles(query) {
    return fetchTMDB("/search/multi", {
        query: query,
        include_adult: false
    });
}

/**
 * Retrieve detailed information about a title.
 */
export async function getTitleDetails(type, id) {
    return fetchTMDB(`/${type}/${id}`, {
        append_to_response: "credits"
    });
}
