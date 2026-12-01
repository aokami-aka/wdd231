import "./navigation.js";
import { API_KEY, API_BASE_URL } from "./config.js";

// Elements
const currentYear = document.querySelector("#current-year");
const apiStatus = document.querySelector("#api-status");

const acknowledgment = document.querySelector(
    "#attribution-acknowledgment"
);
const acknowledgmentStatus = document.querySelector(
    "#acknowledgment-status"
);

const aboutButton = document.querySelector("#about-project-button");
const aboutDialog = document.querySelector("#about-project-dialog");
const closeAboutButton = document.querySelector("#close-about-dialog");

const ACKNOWLEDGMENT_KEY = "cinescope-attributions-reviewed";

// Display the current year.
if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

/**
 * Check whether the TMDB API is responding.
 * This function is exported as part of the ES module.
 */
export async function checkTMDBConnection() {
    if (!apiStatus) return;

    try {
        const url = new URL(`${API_BASE_URL}/configuration`);
        url.searchParams.set("api_key", API_KEY);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`TMDB returned status ${response.status}`);
        }

        const data = await response.json();

        if (data.images) {
            apiStatus.textContent = "TMDB connection: successfully connected.";
            apiStatus.classList.add("success-message");
        } else {
            throw new Error("Unexpected TMDB response.");
        }

    } catch (error) {
        console.error("TMDB connection check failed:", error);

        apiStatus.textContent =
            "TMDB connection could not be verified. Please try again later.";

        apiStatus.classList.add("error-message");
    }
}

/**
 * Load the saved attribution acknowledgment.
 */
function loadAcknowledgment() {
    if (!acknowledgment) return;

    const hasAcknowledged =
        localStorage.getItem(ACKNOWLEDGMENT_KEY) === "true";

    acknowledgment.checked = hasAcknowledged;
    updateAcknowledgmentStatus(hasAcknowledged);
}

/**
 * Update the acknowledgment message.
 */
function updateAcknowledgmentStatus(hasAcknowledged) {
    if (!acknowledgmentStatus) return;

    acknowledgmentStatus.textContent = hasAcknowledged
        ? "Your acknowledgment has been saved on this device."
        : "Your acknowledgment has not been saved.";
}

/**
 * Save the visitor's acknowledgment.
 */
function saveAcknowledgment() {
    if (!acknowledgment) return;

    localStorage.setItem(
        ACKNOWLEDGMENT_KEY,
        String(acknowledgment.checked)
    );

    updateAcknowledgmentStatus(acknowledgment.checked);
}

// Open the project information dialog.
if (aboutButton && aboutDialog) {
    aboutButton.addEventListener("click", () => {
        aboutDialog.showModal();
    });
}

// Close the dialog.
if (closeAboutButton && aboutDialog) {
    closeAboutButton.addEventListener("click", () => {
        aboutDialog.close();
    });
}

// Close the dialog when clicking its backdrop.
if (aboutDialog) {
    aboutDialog.addEventListener("click", event => {
        if (event.target === aboutDialog) {
            aboutDialog.close();
        }
    });
}

// Save acknowledgment when the checkbox changes.
if (acknowledgment) {
    acknowledgment.addEventListener("change", saveAcknowledgment);
}

// Initialize page features.
loadAcknowledgment();
checkTMDBConnection();
