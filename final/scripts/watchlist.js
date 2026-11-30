import { getPopularMovies, getPopularTV } from "./api.js";
import { IMAGE_BASE_URL, POSTER_SIZE } from "./config.js";
import {
    getWatchlist,
    removeFromWatchlist,
    addToWatchlist,
    isInWatchlist
} from "./storage.js";
import { openTitleModal } from "./modal.js";
import "./navigation.js";

// Page elements
const watchlistGrid = document.querySelector("#watchlist-grid");
const recommendationsGrid = document.querySelector("#recommendations-grid");

const watchlistCount = document.querySelector("#watchlist-count");
const watchlistMessage = document.querySelector("#watchlist-message");
const recommendationsMessage = document.querySelector("#recommendations-message");

const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// Create a reusable button
function createButton(text, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", action);
    return button;
}

// Create a title card using DOM methods
function createTitleCard(title, type, mode) {
    const card = document.createElement("article");
    card.className = "title-card";

    const posterContainer = document.createElement("div");
    posterContainer.className = "poster-container";

    if (title.poster_path) {
        const image = document.createElement("img");
        image.src = `${IMAGE_BASE_URL}/${POSTER_SIZE}${title.poster_path}`;
        image.alt = `${title.name || title.title || "Title"} poster`;
        image.loading = "lazy";
        image.width = 500;
        image.height = 750;
        posterContainer.appendChild(image);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "poster-placeholder";
        placeholder.textContent = "No poster available";
        posterContainer.appendChild(placeholder);
    }

    const cardContent = document.createElement("div");
    cardContent.className = "title-card-content";

    const titleName = document.createElement("h3");
    titleName.textContent = title.name || title.title || "Untitled";

    const releaseDate = title.release_date || title.first_air_date || "";
    const year = document.createElement("p");
    year.className = "title-year";
    year.textContent = releaseDate ? releaseDate.substring(0, 4) : "Year unavailable";

    const rating = document.createElement("p");
    rating.className = "title-rating";
    rating.textContent = `★ ${Number(title.vote_average || 0).toFixed(1)} / 10`;

    const category = document.createElement("p");
    category.className = "title-category";
    category.textContent = type === "movie" ? "Movie" : "TV Series";

    const detailsButton = createButton(
        "View Details",
        "details-button",
        () => openTitleModal(title.id, type)
    );

    cardContent.append(titleName, year, rating, category, detailsButton);

    if (mode === "saved") {
        const removeButton = createButton(
            "Remove",
            "remove-button",
            () => {
                removeFromWatchlist(title.id, type);
                renderWatchlist();
                renderRecommendations();
            }
        );

        cardContent.appendChild(removeButton);
    } else {
        const saved = isInWatchlist(title.id, type);

        const saveButton = createButton(
            saved ? "Already Saved" : "＋ Add to Watchlist",
            "save-button",
            () => {
                const added = addToWatchlist(title, type);

                if (added) {
                    renderWatchlist();
                    renderRecommendations();
                }
            }
        );

        saveButton.disabled = saved;
        cardContent.appendChild(saveButton);
    }

    card.append(posterContainer, cardContent);

    return card;
}

// Render saved titles
function renderWatchlist() {
    const savedTitles = getWatchlist();

    watchlistGrid.replaceChildren();

    watchlistCount.textContent =
        `${savedTitles.length} ${savedTitles.length === 1 ? "title" : "titles"}`;

    if (savedTitles.length === 0) {
        watchlistMessage.textContent =
            "Your watchlist is empty. Visit Discover or the Catalog to add movies and TV shows.";

        const discoverLink = document.createElement("a");
        discoverLink.href = "catalog.html";
        discoverLink.textContent = "Explore the catalog";
        discoverLink.className = "empty-state-link";

        watchlistGrid.appendChild(discoverLink);
        return;
    }

    watchlistMessage.textContent = "";

    savedTitles.forEach(title => {
        const card = createTitleCard(title, title.type, "saved");
        watchlistGrid.appendChild(card);
    });
}

// Calculate recommendation relevance
function calculateGenreScore(title, preferredGenres) {
    if (!title.genre_ids || preferredGenres.size === 0) {
        return 0;
    }

    return title.genre_ids.filter(genreId => preferredGenres.has(genreId)).length;
}

// Fetch and render recommendations
async function renderRecommendations() {
    recommendationsGrid.replaceChildren();
    recommendationsMessage.textContent = "Loading recommendations...";

    try {
        const [movieData, tvData] = await Promise.all([
            getPopularMovies(),
            getPopularTV()
        ]);

        const savedTitles = getWatchlist();

        // Collect genres from the user's saved titles
        const preferredGenres = new Set(
            savedTitles.flatMap(title => title.genre_ids || [])
        );

        // Add media type to each result
        const movies = (movieData.results || []).map(title => ({
            ...title,
            media_type: "movie"
        }));

        const tvShows = (tvData.results || []).map(title => ({
            ...title,
            media_type: "tv"
        }));

        // Combine and remove titles already saved
        const combinedTitles = [...movies, ...tvShows].filter(title =>
            !isInWatchlist(title.id, title.media_type)
        );

        // Prioritize titles that share genres with saved items
        const rankedTitles = combinedTitles
            .map(title => ({
                ...title,
                genreScore: calculateGenreScore(title, preferredGenres)
            }))
            .sort((a, b) => {
                if (b.genreScore !== a.genreScore) {
                    return b.genreScore - a.genreScore;
                }

                return b.popularity - a.popularity;
            });

        const recommendations = rankedTitles.slice(0, 12);

        recommendationsMessage.textContent = preferredGenres.size > 0
            ? "Recommendations are prioritized using genres from your watchlist."
            : "Here are some popular titles to help you get started.";

        recommendations.forEach(title => {
            const card = createTitleCard(
                title,
                title.media_type,
                "recommendation"
            );

            recommendationsGrid.appendChild(card);
        });

        if (recommendations.length === 0) {
            recommendationsMessage.textContent =
                "No recommendations are available right now. Please try again later.";
        }
    } catch (error) {
        console.error("Could not load recommendations:", error);

        recommendationsMessage.textContent =
            "We couldn't load recommendations. Please refresh the page and try again.";
    }
}

// Initial page load
renderWatchlist();
renderRecommendations();