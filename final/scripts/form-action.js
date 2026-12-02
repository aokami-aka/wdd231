
import "./navigation.js";
import { API_KEY, API_BASE_URL } from "./config.js";

const STORAGE_KEY = "cinescope-contact-submission";

// Display the current year.
const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

/**
 * Save submitted information in localStorage.
 */
function saveSubmission(submission) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submission));
        return true;
    } catch (error) {
        console.error("Could not save form submission:", error);
        return false;
    }
}

/**
 * Retrieve previously submitted information.
 */
function getSavedSubmission() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
        console.error("Could not retrieve saved submission:", error);
        return null;
    }
}

/**
 * Display submitted information on the page.
 */
function renderSubmission(submission) {
    if (!submission) {
        return;
    }

    const resultSection = document.querySelector("#submission-result");
    const contactForm = document.querySelector("#contact-form");

    document.querySelector("#result-name").textContent = submission.name;
    document.querySelector("#result-email").textContent = submission.email;
    document.querySelector("#result-subject").textContent = submission.subject;
    document.querySelector("#result-message").textContent = submission.message;

    if (contactForm) {
        contactForm.hidden = true;
    }

    if (resultSection) {
        resultSection.hidden = false;

        const heading = resultSection.querySelector("h2");

        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus();
        }
    }
}

/**
 * Read the form information from the URL.
 * If no new information exists, retrieve the previous submission.
 */
export function displaySubmission() {
    const params = new URLSearchParams(window.location.search);

    const name = params.get("name");
    const email = params.get("email");
    const subject = params.get("subject");
    const message = params.get("message");

    let submission = null;

    if (name && email && subject && message) {
        submission = {
            name,
            email,
            subject,
            message,
            submittedAt: new Date().toISOString()
        };

        saveSubmission(submission);

        renderSubmission(submission);

        // Open the confirmation dialog after a new submission.
        const confirmationDialog = document.querySelector("#confirmation-dialog");

        if (confirmationDialog && !confirmationDialog.open) {
            confirmationDialog.showModal();
        }

        return;
    }

    // Restore the last submission if the page is revisited.
    submission = getSavedSubmission();

    if (submission) {
        renderSubmission(submission);
    }
}

/**
 * Check whether the TMDB API is reachable.
 */
export async function checkTMDBConnection() {
    const statusElement = document.querySelector("#api-status");

    if (!statusElement) {
        return;
    }

    if (!API_KEY || API_KEY === "YOUR_TMDB_API_KEY") {
        statusElement.textContent =
            "TMDB connection check unavailable. Configure your API key in config.js.";

        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/configuration?api_key=${encodeURIComponent(API_KEY)}`
        );

        if (!response.ok) {
            throw new Error(`TMDB request failed: ${response.status}`);
        }

        const data = await response.json();

        if (data.images) {
            statusElement.textContent = "TMDB API connection successful.";
            statusElement.classList.add("success-message");
        } else {
            throw new Error("Unexpected TMDB response.");
        }
    } catch (error) {
        console.error("TMDB connection error:", error);

        statusElement.textContent =
            "Unable to connect to TMDB. Please check the API configuration.";

        statusElement.classList.add("error-message");
    }
}

/**
 * Configure the confirmation dialog.
 */
function setupConfirmationDialog() {
    const dialog = document.querySelector("#confirmation-dialog");
    const closeButton = document.querySelector("#close-confirmation");

    if (!dialog || !closeButton) {
        return;
    }

    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}

/**
 * Clear the stored submission when the visitor starts again.
 */
function setupNewSubmissionLink() {
    const anotherMessageLink = document.querySelector("#another-message");

    if (!anotherMessageLink) {
        return;
    }

    anotherMessageLink.addEventListener("click", () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error("Could not clear saved submission:", error);
        }
    });
}

// Initialize page features.
displaySubmission();
setupConfirmationDialog();
setupNewSubmissionLink();
checkTMDBConnection();
