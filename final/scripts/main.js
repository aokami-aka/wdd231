
import {
    getTrending,
    getPopularMovies,
    getPopularTV
} from "./api.js";

import { IMAGE_BASE_URL, POSTER_SIZE } from "./config.js";

import "./navigation.js";

const trendingGrid = document.querySelector("#trending-grid");
const movieGrid = document.querySelector("#movie-grid");
const tvGrid = document.querySelector("#tv-grid");

const trendingError = document.querySelector("#trending-error");

document.querySelector("#current-year").textContent =
    new Date().getFullYear();

/**
 * Generate a title card from TMDB data.
 */
function createTitleCard(title) {
    const name = title.title || title.name;
    const date = title.release_date || title.first_air_date;
    const year = date ? date.slice(0, 4) : "Release date unavailable";
    const type = title.media_type ||
        (title.title ? "movie" : "tv");

    const poster = title.poster_path
        ? `${IMAGE_BASE_URL}/${POSTER_SIZE}${title.poster_path}`
        : "";

    const article = document.createElement("article");
    article.className = "title-card";

    const image = document.createElement("img");
    image.alt = `Poster for ${name}`;
    image.loading = "lazy";
    image.width = 300;
    image.height = 450;

    if (poster) {
        image.src = poster;
    } else {
        image.classList.add("poster-placeholder");
        image.alt = `No poster available for ${name}`;
    }

    const heading = document.createElement("h3");
    heading.textContent = name;

    const yearText = document.createElement("p");
    yearText.textContent = year;

    const rating = document.createElement("p");
    rating.textContent = `★ ${Number(title.vote_average || 0).toFixed(1)}`;

    const category = document.createElement("p");
    category.textContent = type === "movie" ? "Movie" : "TV Series";

    article.append(image, heading, yearText, rating, category);

    return article;
}

/**
 * Render titles using the provided data.
 */
function renderTitles(container, titles) {
    if (!container) return;

    container.replaceChildren();

    titles.forEach((title) => {
        container.append(createTitleCard(title));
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

        const trendingTitles = trending.results
            .filter(item => item.media_type === "movie" ||
                            item.media_type === "tv")
            .slice(0, 10);

        renderTitles(trendingGrid, trendingTitles);
        renderTitles(movieGrid, movies.results.slice(0, 10));
        renderTitles(tvGrid, series.results.slice(0, 10));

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
