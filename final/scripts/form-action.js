import "./navigation.js";

/**
 * Display the current year in the footer.
 */
const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

/**
 * Read submitted form data from the URL.
 */
export function displaySubmission() {
    const params = new URLSearchParams(window.location.search);

    const resultSection = document.querySelector("#submission-result");
    const contactForm = document.querySelector("#contact-form");

    const name = params.get("name");
    const email = params.get("email");
    const subject = params.get("subject");
    const message = params.get("message");

    // Do not show a confirmation when no form data exists.
    if (!name || !email || !subject || !message) {
        return;
    }

    // Display submitted values as text, not HTML.
    document.querySelector("#result-name").textContent = name;
    document.querySelector("#result-email").textContent = email;
    document.querySelector("#result-subject").textContent = subject;
    document.querySelector("#result-message").textContent = message;

    // Hide the form and show the submission summary.
    if (contactForm) {
        contactForm.hidden = true;
    }

    if (resultSection) {
        resultSection.hidden = false;
    }

    // Move focus to the confirmation heading for accessibility.
    const heading = resultSection.querySelector("h2");

    if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus();
    }
}

displaySubmission();
