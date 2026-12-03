import { hexToString, removeColorClasses } from "./colorMap.js";
import { renderCarouselView } from "./carousel.js";
import { renderDeckView } from "./deck-view.js";
import { requestConfirmation } from "./modal.js";
import { updateSubmitBtn, showError } from "./new-deck-view.js";
import { getDecks, deleteDeck } from "./api.js";
import { fetchedDecks, getDeckByID, removeDeckByID } from "./decks.js";

const homeView = document.querySelector("#home");
const deckView = document.querySelector("#deck-view");
const notFoundView = document.querySelector("#not-found");
const carouselView = document.querySelector("#carousel");
const aboutView = document.querySelector("#about");
const newDeckView = document.querySelector("#new-deck-view");
const mainContent = document.querySelector(".page__main-content");
const homeDeckList = homeView.querySelector(".gallery__list");

/**
 * Clones the deck template, populates it with deck data, and attaches the
 * deck deletion confirmation handler.
 *
 * @param {Object} item - The deck to render.
 * @param {string} item._id - The deck's unique identifier.
 * @param {string} item.name - The deck's display name.
 * @param {string} [item.color] - The deck's hexadecimal display color.
 * @param {Array<{question: string, answer: string}>} item.cards - The deck's cards.
 * @returns {DocumentFragment} The populated deck card fragment.
 */
function createDeckEl(item) {
  const deckEl = document
    .querySelector("#deck-template")
    .content.cloneNode(true);
  const deckCard = deckEl.querySelector(".card");
  deckCard.dataset.deckId = item._id;
  const colorName = hexToString(item.color);
  removeColorClasses(deckCard);
  if (colorName) {
    deckCard.classList.add(`card_color_${colorName}`);
  }
  const deckLink = deckEl.querySelector(".card__link");
  deckLink.href = `#${item._id}`;
  deckEl.querySelector(".card__title").textContent = item.name;
  deckEl.querySelector(".card__count").textContent =
    `${item.cards.length} cards`;
  const deleteButton = deckEl.querySelector(".card__delete-btn");
  deleteButton.addEventListener("click", () => {
    requestConfirmation("Are you sure you want to delete this deck?", () => {
      deleteDeck(item._id)
        .then(() => {
          removeDeckByID(item._id);
          deleteButton.closest(".card").remove();
        })
        .catch(() => {
          showError("Could not delete deck.");
        });
    });
  });
  return deckEl;
}

/**
 * Prepends a rendered deck card to the home deck list.
 *
 * @param {Object} item - The deck to render.
 * @param {string} item._id - The deck's unique identifier.
 * @param {string} item.name - The deck's display name.
 * @param {string} [item.color] - The deck's hexadecimal display color.
 * @param {Array<{question: string, answer: string}>} item.cards - The deck's cards.
 * @returns {void}
 */
function renderDeckEl(item) {
  const deckEl = createDeckEl(item);
  homeDeckList.prepend(deckEl);
}

/**
 * Hides every routed view before the router reveals the selected view.
 *
 * @returns {void}
 */
function hideViews() {
  homeView.hidden = true;
  deckView.hidden = true;
  notFoundView.hidden = true;
  carouselView.hidden = true;
  aboutView.hidden = true;
  newDeckView.hidden = true;
}

getDecks()
  .then((decks) => {
    fetchedDecks.push(...decks);
    decks.forEach(renderDeckEl);
  })
  .catch(() => {
    showError("Can't fetch decks");
  })
  .finally(() => {
    router();
  });

/**
 * Reads the current URL hash and displays the matching application view.
 *
 * @returns {void}
 */
function router() {
  const hash = window.location.hash.slice(1);
  const [firstSegment, secondSegment, thirdSegment] = hash.split("/");
  const deckId = firstSegment === "deck" ? secondSegment : firstSegment;
  const action = firstSegment === "deck" ? thirdSegment : secondSegment;

  if (!deckId || deckId === "home") {
    hideViews();
    homeView.hidden = false;
    mainContent.classList.remove("page__main-content_location_carousel");
    return;
  }

  if (hash === "home") {
    hideViews();
    homeView.hidden = false;
    mainContent.classList.remove("page__main-content_location_carousel");
    return;
  }

  if (hash === "new-deck") {
    hideViews();
    updateSubmitBtn();
    mainContent.insertBefore(newDeckView, aboutView);
    aboutView.hidden = false;
    newDeckView.hidden = false;
    mainContent.classList.remove("page__main-content_location_carousel");
    return;
  }

  if (hash === "about") {
    hideViews();
    aboutView.hidden = false;
    mainContent.classList.remove("page__main-content_location_carousel");
    return;
  }

  const deck = getDeckByID(deckId);
  if (deck && !action) {
    hideViews();
    document.querySelector("#deck-view").hidden = false;
    mainContent.classList.remove("page__main-content_location_carousel");
    renderDeckView(deck);
    return;
  }

  if (deck && action === "practice") {
    hideViews();
    if (deck.cards.length === 0) {
      document.querySelector("#deck-view").hidden = false;
      mainContent.classList.remove("page__main-content_location_carousel");
      renderDeckView(deck);
      return;
    }
    carouselView.hidden = false;
    mainContent.classList.add("page__main-content_location_carousel");
    renderCarouselView(deck);
    return;
  }

  hideViews();
  notFoundView.hidden = false;
  mainContent.classList.remove("page__main-content_location_carousel");
}

document
  .querySelector("#home .gallery__new-deck-btn")
  .addEventListener("click", () => {
    window.location.hash = "new-deck";
  });

window.addEventListener("hashchange", router);
router();
