import { fetchedDecks } from "./decks.js";
import { addDeck } from "./api.js";

const HEX_DIGITS = /^[0-9a-fA-F]{6}$/;
const form = document.querySelector("#new-deck-form");
const submitBtn = document.querySelector(".new-deck-submit-btn");
const textArea = document.querySelector("textarea");
const errorModal = document.querySelector("#error-modal");
const closeBtn = document.querySelector(".modal__close");
const errorMessageEl = document.querySelector(".modal__error");

/**
 * Returns a consistent lowercase hex color string with a leading "#".
 * Accepts values with or without a leading "#". Returns "#64d583" as a
 * fallback if the value is missing or not a valid 6-digit hex.
 *
 * @param {string|undefined} color - The selected or user-provided deck color.
 * @returns {string} A normalized six-digit hexadecimal color with a leading "#".
 */
function normalizeColor(color) {
  if (!color) return "#64d583";
  const hex = color.startsWith("#") ? color.slice(1) : color;
  if (!HEX_DIGITS.test(hex)) return "#64d583";
  return "#" + hex.toLowerCase();
}

/**
 * Parses a string as JSON.
 *
 * @param {string} jsonString - The JSON text to parse.
 * @returns {unknown} The value represented by the JSON string.
 * @throws {SyntaxError} If the string does not contain valid JSON.
 */
function parseJSON(jsonString) {
  return JSON.parse(jsonString);
}

/**
 * Checks that a deck name is a string between 2 and 80 characters long.
 *
 * @param {unknown} name - The candidate deck name.
 * @returns {boolean} True if the name satisfies the length requirements.
 */
function validateName(name) {
  return typeof name === "string" && name.length >= 2 && name.length <= 80;
}

/**
 * Checks the required top-level fields of parsed deck JSON.
 *
 * @param {unknown} jsonData - The parsed JSON value; valid input has a `name`
 *   string between 2 and 80 characters and a `cards` array.
 * @returns {string|null} A validation error message, or null if the value is
 *   an object with a valid name and a cards array.
 */
function validateDeck(jsonData) {
  if (
    jsonData === null ||
    typeof jsonData !== "object" ||
    Array.isArray(jsonData)
  ) {
    return "JSON must be an object.";
  }

  if (!validateName(jsonData.name)) {
    return "Name must be a string between 2 and 80 characters.";
  }

  if (!Array.isArray(jsonData.cards)) {
    return "Cards must be an array.";
  }

  return null;
}

/**
 * Updates the submit button's disabled state based on whether the JSON field
 * contains non-whitespace text.
 *
 * @returns {void}
 */
function updateSubmitBtn() {
  submitBtn.disabled = textArea.value.trim().length === 0;
}

textArea.addEventListener("input", updateSubmitBtn);
updateSubmitBtn();

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const values = Object.fromEntries(formData);
  let jsonData;
  try {
    jsonData = parseJSON(textArea.value);
  } catch {
    showError("Invalid JSON. Check the syntax and try again.");
    return;
  }

  const validationError = validateDeck(jsonData);
  if (validationError) {
    showError(validationError);
    return;
  }

  const colorValue = normalizeColor(values.color);

  if (jsonData.color !== undefined) {
    if (typeof jsonData.color !== "string") {
      showError(
        "If provided, the JSON color must be a string matching the selected color.",
      );
      return;
    }

    if (jsonData.color.toLowerCase() !== colorValue) {
      showError(
        "The JSON color does not match the color selected in the picker.",
      );
      return;
    }
  }

  addDeck({
    name: jsonData.name,
    cards: jsonData.cards,
    color: colorValue,
  })
    .then((newDeck) => {
      fetchedDecks.push(newDeck);
      window.location.hash = "deck/" + newDeck._id;
    })
    .catch(() => {
      showError("Could not add new deck.");
    });
});

/**
 * Displays an error message in the error modal.
 *
 * @param {string} message - The error text to display.
 * @returns {void}
 */
function showError(message) {
  errorMessageEl.textContent = message;
  errorModal.classList.add("modal_visible");
}

closeBtn.addEventListener("click", () => {
  errorModal.classList.remove("modal_visible");
});

export { updateSubmitBtn, showError };
