import { getTitleDetails } from "./api.js";
import { IMAGE_BASE_URL, POSTER_SIZE, BACKDROP_SIZE } from "./config.js";
import {
    addToWatchlist,
    isInWatchlist
} from "./storage.js";

const dialog = document.querySelector("#title-dialog");
const modalContent = document.querySelector("#modal-content");
const closeButton = document.querySelector("#close-dialog");

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

/**
 * Open the title details modal.
 */
export async function openTitleModal(id, type) {
    if (!dialog || !modalContent) return;

    modalContent.innerHTML = "<p>Loading title information...</p>";

    dialog.showModal();

    try {
        const details = await getTitleDetails(type, id);

        const title = details.title || details.name;
        const releaseDate = details.release_date ||
            details.first_air_date || "Unknown";

        const genres = details.genres
            ?.map(genre => genre.name)
            .join(", ") || "Not available";

        const runtime = type === "movie"
            ? `${details.runtime || "Unknown"} minutes`
            : `${details.number_of_seasons || "Unknown"} seasons`;

        const cast = details.credits?.cast
            ?.slice(0, 8)
            .map(person => person.name)
            .join(", ") || "Cast information unavailable";

        const poster = details.poster_path
            ? `${IMAGE_BASE_URL}/${POSTER_SIZE}${details.poster_path}`
            : "";

        const backdrop = details.backdrop_path
            ? `${IMAGE_BASE_URL}/${BACKDROP_SIZE}${details.backdrop_path}`
            : "";

        const saved = isInWatchlist(details.id, type);

        modalContent.innerHTML = `
            <div class="modal-backdrop"
                ${backdrop ? `style="background-image: url('${escapeHTML(backdrop)}')"` : ""}>
            </div>

            <div class="modal-details">
                ${poster
                    ? `<img class="modal-poster"
                        src="${poster}"
                        alt="Poster for ${title}">`
                    : ""}

                <div class="modal-information">
                    <p class="eyebrow">
                        ${type === "movie" ? "MOVIE" : "TV SERIES"}
                    </p>

                    <h2>${escapeHTML(title)}</h2>

                    <p>${escapeHTML(releaseDate.slice(0, 4))}</p>

                    <p class="modal-rating">
                        ★ ${Number(details.vote_average || 0).toFixed(1)} / 10
                    </p>

                    <h3>Overview</h3>
                    <p>${escapeHTML(details.overview || "No overview available.")}</p>

                    <h3>Genres</h3>
                    <p>${escapeHTML(genres)}</p>

                    <h3>Cast</h3>
                    <p>${escapeHTML(cast)}</p>

                    <button
                        id="save-title"
                        class="primary-button"
                        type="button"
                        ${saved ? "disabled" : ""}>
                        ${saved ? "Already in Watchlist" : "Add to Watchlist"}
                    </button>
                </div>
            </div>
        `;

        const saveButton = modalContent.querySelector("#save-title");

        saveButton.addEventListener("click", () => {
            const added = addToWatchlist(details, type);

            if (added) {
                saveButton.textContent = "Added to Watchlist";
                saveButton.disabled = true;
            }
        });

    } catch (error) {
        console.error("Could not load title details:", error);

        modalContent.innerHTML = `
            <p class="error-message">
                Unable to load this title's information.
                Please try again later.
            </p>
        `;
    }
}

if (closeButton) {
    closeButton.addEventListener("click", () => dialog.close());
}

if (dialog) {
    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}
