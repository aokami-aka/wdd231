import {
    getTrending,
    getPopularMovies,
    getPopularTV
} from "./api.js";

import { IMAGE_BASE_URL, POSTER_SIZE } from "./config.js";
import { openTitleModal } from "./modal.js";
import "./navigation.js";

const trendingGrid = document.querySelector("#trending-grid");
const movieGrid = document.querySelector("#movie-grid");
const tvGrid = document.querySelector("#tv-grid");
const trendingError = document.querySelector("#trending-error");

const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

const STORAGE_KEY = "cinescope-watchlist";

/**
 * Read saved titles directly from localStorage.
 */
function getSavedTitles() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        console.error("Could not read the watchlist:", error);
        return [];
    }
}

/**
 * Save a title directly to localStorage.
 */
function saveTitle(title, type) {
    const savedTitles = getSavedTitles();

    const alreadySaved = savedTitles.some(item =>
        item.id === title.id && item.type === type
    );

    if (alreadySaved) {
        return false;
    }

    savedTitles.push({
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

    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTitles));

    return true;
}

/**
 * Check whether a title is already in the watchlist.
 */
function isTitleSaved(id, type) {
    return getSavedTitles().some(item =>
        item.id === id && item.type === type
    );
}

/**
 * Generate a title card from TMDB data.
 */
function createTitleCard(title) {
    const name = title.title || title.name || "Untitled";
    const date = title.release_date || title.first_air_date;
    const year = date ? date.slice(0, 4) : "Release date unavailable";
    const type = title.media_type || (title.title ? "movie" : "tv");

    const article = document.createElement("article");
    article.className = "title-card";

    const image = document.createElement("img");
    image.alt = `Poster for ${name}`;
    image.loading = "lazy";
    image.width = 300;
    image.height = 450;

    if (title.poster_path) {
        image.src = `${IMAGE_BASE_URL}/${POSTER_SIZE}${title.poster_path}`;
    } else {
        image.classList.add("poster-placeholder");
        image.alt = `No poster available for ${name}`;
    }

    const heading = document.createElement("h3");
    heading.textContent = name;

    const yearText = document.createElement("p");
    yearText.textContent = year;

    const rating = document.createElement("p");
    rating.textContent =
        `★ ${Number(title.vote_average || 0).toFixed(1)} / 10`;

    const category = document.createElement("p");
    category.textContent = type === "movie" ? "Movie" : "TV Series";

    // Details button opens the accessible dialog.
    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "details-button";
    detailsButton.textContent = "View Details";

    detailsButton.addEventListener("click", () => {
        openTitleModal(title.id, type);
    });

    // Watchlist button saves the selected title.
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "save-button";

    const updateSaveButton = () => {
        const saved = isTitleSaved(title.id, type);
        saveButton.textContent = saved
            ? "Already in Watchlist"
            : "＋ Add to Watchlist";
        saveButton.disabled = saved;
    };

    updateSaveButton();

    saveButton.addEventListener("click", () => {
        const added = saveTitle(title, type);

        if (added) {
            updateSaveButton();
        }
    });

    article.append(
        image,
        heading,
        yearText,
        rating,
        category,
        detailsButton,
        saveButton
    );

    return article;
}

/**
 * Render titles using the provided data.
 */
function renderTitles(container, titles) {
    if (!container) return;

    container.replaceChildren();

    titles.forEach(title => {
        container.appendChild(createTitleCard(title));
    });
}

/**
 * Load the homepage content.
 */
async function loadHomepage() {
    try {
        const [trending, movies, series] = await Promise.all([
            getTrending(),
            getPopularMovies(),
            getPopularTV()
        ]);

        const trendingTitles = (trending.results || [])
            .filter(item =>
                item.media_type === "movie" ||
                item.media_type === "tv"
            )
            .slice(0, 10);

        renderTitles(trendingGrid, trendingTitles);
        renderTitles(movieGrid, (movies.results || []).slice(0, 10));
        renderTitles(tvGrid, (series.results || []).slice(0, 10));

    } catch (error) {
        console.error("Homepage loading error:", error);

        if (trendingError) {
            trendingError.hidden = false;
        }

        [trendingGrid, movieGrid, tvGrid].forEach(container => {
            if (container) {
                container.textContent =
                    "Unable to load content. Please try again later.";
            }
        });
    }
}

loadHomepage();
