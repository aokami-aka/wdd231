import { fetchTMDB } from "./api.js";
import { IMAGE_BASE_URL, POSTER_SIZE } from "./config.js";
import { openTitleModal } from "./modal.js";
import "./navigation.js";

const catalogGrid = document.querySelector("#catalog-grid");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");
const genreFilter = document.querySelector("#genre-filter");
const clearFilters = document.querySelector("#clear-filters");

const resultsHeading = document.querySelector("#results-heading");
const resultsCount = document.querySelector("#results-count");
const catalogError = document.querySelector("#catalog-error");

const previousButton = document.querySelector("#previous-page");
const nextButton = document.querySelector("#next-page");
const pageNumber = document.querySelector("#page-number");

let currentPage = 1;
let currentQuery = "";
let currentType = "all";
let currentGenre = "all";
let totalPages = 1;
let searchMode = false;

const movieGenres = [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comedy" },
    { id: 80, name: "Crime" },
    { id: 99, name: "Documentary" },
    { id: 18, name: "Drama" },
    { id: 14, name: "Fantasy" },
    { id: 27, name: "Horror" },
    { id: 10749, name: "Romance" },
    { id: 878, name: "Science Fiction" },
    { id: 53, name: "Thriller" }
];

const tvGenres = [
    { id: 10759, name: "Action & Adventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comedy" },
    { id: 80, name: "Crime" },
    { id: 99, name: "Documentary" },
    { id: 18, name: "Drama" },
    { id: 10765, name: "Sci-Fi & Fantasy" },
    { id: 10768, name: "War & Politics" }
];

/**
 * Populate the genre filter.
 */
function populateGenres() {
    const genres = currentType === "tv"
        ? tvGenres
        : currentType === "movie"
            ? movieGenres
            : [...movieGenres, ...tvGenres];

    const uniqueGenres = [
        ...new Map(genres.map(genre => [genre.id, genre])).values()
    ];

    genreFilter.innerHTML = '<option value="all">All genres</option>';

    uniqueGenres.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre.id;
        option.textContent = genre.name;
        genreFilter.append(option);
    });
}

/**
 * Create a catalog title card.
 */
function createCatalogCard(title) {
    const name = title.title || title.name;
    const date = title.release_date || title.first_air_date;
    const type = title.media_type ||
        (title.title ? "movie" : "tv");

    const article = document.createElement("article");
    article.className = "title-card";

    const image = document.createElement("img");
    image.alt = `Poster for ${name}`;
    image.loading = "lazy";
    image.width = 300;
    image.height = 450;

    if (title.poster_path) {
        image.src =
            `${IMAGE_BASE_URL}/${POSTER_SIZE}${title.poster_path}`;
    } else {
        image.alt = `No poster available for ${name}`;
        image.classList.add("poster-placeholder");
    }

    const information = document.createElement("div");
    information.className = "card-information";

    const heading = document.createElement("h3");
    heading.textContent = name;

    const year = document.createElement("p");
    year.textContent = date
        ? date.slice(0, 4)
        : "Release date unavailable";

    const rating = document.createElement("p");
    rating.textContent =
        `★ ${Number(title.vote_average || 0).toFixed(1)} / 10`;

    const category = document.createElement("p");
    category.textContent =
        type === "movie" ? "Movie" : "TV Series";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "secondary-button";
    detailsButton.textContent = "View details";

    detailsButton.addEventListener("click", () => {
        openTitleModal(title.id, type);
    });

    information.append(heading, year, rating, category, detailsButton);
    article.append(image, information);

    return article;
}

/**
 * Display catalog results.
 */
function renderCatalog(titles) {
    catalogGrid.replaceChildren();

    if (!titles.length) {
        catalogGrid.textContent =
            "No titles found. Try changing your search or filters.";
        return;
    }

    titles.forEach(title => {
        catalogGrid.append(createCatalogCard(title));
    });
}

/**
 * Retrieve the catalog data.
 */
async function loadCatalog() {
    catalogError.hidden = true;
    catalogGrid.innerHTML = '<p class="loading-message">Loading titles...</p>';

    previousButton.disabled = true;
    nextButton.disabled = true;

    try {
        let response;

        if (searchMode && currentQuery) {
            response = await fetchTMDB("/search/multi", {
                query: currentQuery,
                include_adult: false,
                page: currentPage
            });
        } else if (currentType === "all") {
            response = await fetchTMDB("/trending/all/week", {
                page: currentPage
            });
        } else if (currentType === "movie") {
            response = await fetchTMDB("/discover/movie", {
                page: currentPage,
                sort_by: "popularity.desc",
                with_genres: currentGenre === "all" ? "" : currentGenre
            });
        } else {
            response = await fetchTMDB("/discover/tv", {
                page: currentPage,
                sort_by: "popularity.desc",
                with_genres: currentGenre === "all" ? "" : currentGenre
            });
        }

        let titles = response.results.filter(item =>
            item.media_type !== "person"
        );

        if (searchMode && currentType !== "all") {
            titles = titles.filter(item =>
                item.media_type === currentType
            );
        }

        if (currentGenre !== "all" && currentType === "all") {
            const genreId = Number(currentGenre);

            titles = titles.filter(item =>
                item.genre_ids?.includes(genreId)
            );
        }

        totalPages = Math.min(response.total_pages || 1, 500);

        renderCatalog(titles);

        resultsCount.textContent =
            `${response.total_results || titles.length} results`;

        resultsHeading.textContent = searchMode
            ? `Search results for "${currentQuery}"`
            : currentType === "movie"
                ? "Popular movies"
                : currentType === "tv"
                    ? "Popular TV series"
                    : "Trending titles";

        pageNumber.textContent =
            `Page ${currentPage} of ${totalPages}`;

        previousButton.disabled = currentPage <= 1;
        nextButton.disabled = currentPage >= totalPages;

    } catch (error) {
        console.error("Catalog loading error:", error);

        catalogGrid.replaceChildren();
        catalogError.hidden = false;

        resultsCount.textContent = "Unable to load results.";
    }
}

/**
 * Search submission.
 */
searchForm.addEventListener("submit", event => {
    event.preventDefault();

    currentQuery = searchInput.value.trim();
    searchMode = currentQuery.length > 0;
    currentPage = 1;

    loadCatalog();
});

/**
 * Change category.
 */
typeFilter.addEventListener("change", () => {
    currentType = typeFilter.value;
    currentGenre = "all";
    genreFilter.value = "all";
    currentPage = 1;

    populateGenres();
    loadCatalog();
});

/**
 * Change genre.
 */
genreFilter.addEventListener("change", () => {
    currentGenre = genreFilter.value;
    currentPage = 1;

    loadCatalog();
});

/**
 * Clear all filters.
 */
clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    typeFilter.value = "all";
    currentType = "all";
    currentGenre = "all";
    currentQuery = "";
    searchMode = false;
    currentPage = 1;

    populateGenres();
    loadCatalog();
});

/**
 * Pagination.
 */
previousButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadCatalog();
    }
});

nextButton.addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage++;
        loadCatalog();
    }
});

/**
 * Read URL filters.
 */
const urlParams = new URLSearchParams(window.location.search);
const initialType = urlParams.get("type");

if (["movie", "tv"].includes(initialType)) {
    currentType = initialType;
    typeFilter.value = initialType;
}

document.querySelector("#current-year").textContent =
    new Date().getFullYear();

populateGenres();
loadCatalog();
