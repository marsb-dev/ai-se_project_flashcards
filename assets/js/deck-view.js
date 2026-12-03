import { hexToString, removeColorClasses } from "./colorMap.js";
import { requestConfirmation } from "./modal.js";
import { addCard, deleteCard, updateCard } from "./api.js";
import { showError } from "./new-deck-view.js";

const deckView = document.querySelector("#deck-view");
const homeDeckList = document.querySelector("#home .gallery__list");
const deckCardList = deckView.querySelector(".gallery__list");
const deckViewTitle = deckView.querySelector(".gallery__title");
const practiceButton = deckView.querySelector(".gallery__practice-btn");
const newCardButton = deckView.querySelector(".gallery__new-card-btn");
const cardTemplate = document.querySelector("#card-template");

let activeDeck = null;

/**
 * Clones a flashcard template and applies the deck color.
 *
 * @param {Object} deck - The deck containing the card.
 * @param {string} deck._id - The deck's unique identifier.
 * @param {string} [deck.color] - The deck's hexadecimal display color.
 * @returns {HTMLLIElement} The populated flashcard list item.
 */
function createCardEl(deck) {
  const cardEl = cardTemplate.content.querySelector(".card").cloneNode(true);
  const colorName = hexToString(deck.color);
  removeColorClasses(cardEl);
  if (colorName) {
    cardEl.classList.add(`card_color_${colorName}`);
  }
  return cardEl;
}

/**
 * Updates the card count shown on the home deck card.
 *
 * @param {Object} deck - The deck whose card count changed.
 * @returns {void}
 */
function updateHomeCardCount(deck) {
  const homeDeckCard = [...homeDeckList.querySelectorAll(".card")].find(
    (card) => card.dataset.deckId === deck._id,
  );
  if (homeDeckCard) {
    homeDeckCard.querySelector(".card__count").textContent =
      `${deck.cards.length} cards`;
  }
}

/**
 * Shows the single-form question/answer editor for a card.
 *
 * @param {HTMLLIElement} cardEl - The card element to edit.
 * @param {Object} deck - The deck containing the card.
 * @param {{_id: string, question: string, answer: string}|null} card - The
 *   existing card, or null when creating a card.
 * @returns {void}
 */
function showCardForm(cardEl, deck, card) {
  const cardText = cardEl.querySelector(".card__text");
  const cardRow = cardEl.querySelector(".card__row:not(.card__row_edit)");
  const form = cardEl.querySelector(".card__edit-form");
  const questionInput = form.querySelector(".card__input_question");
  const answerInput = form.querySelector(".card__input_answer");
  const flipButton = form.querySelector(".card__form-flip-btn");
  const saveButton = form.querySelector(".card__save-btn");
  let showingAnswer = false;

  cardText.hidden = true;
  cardRow.hidden = true;
  form.hidden = false;
  cardEl.classList.add("card_editing");
  cardEl.classList.remove("card_color_white");
  questionInput.value = card ? card.question : "";
  answerInput.value = card ? card.answer : "";
  answerInput.hidden = true;
  questionInput.required = true;
  answerInput.required = false;
  questionInput.focus();

  flipButton.addEventListener("click", () => {
    showingAnswer = !showingAnswer;
    questionInput.hidden = showingAnswer;
    answerInput.hidden = !showingAnswer;
    questionInput.required = !showingAnswer;
    answerInput.required = showingAnswer;
    cardEl.classList.toggle("card_color_white", showingAnswer);
    flipButton.setAttribute(
      "aria-label",
      showingAnswer ? "Show question" : "Show answer",
    );
    (showingAnswer ? answerInput : questionInput).focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();
    if (!question || !answer) {
      showError("Enter both a question and an answer.");
      return;
    }

    saveButton.disabled = true;
    const saveRequest = card
      ? updateCard(card._id, { question, answer })
      : addCard(deck._id, { question, answer });

    saveRequest
      .then((savedCard) => {
        const updatedCard = { ...(card || {}), ...savedCard, question, answer };
        if (card) {
          Object.assign(card, updatedCard);
        } else {
          deck.cards.push(updatedCard);
        }
        renderDeckView(deck);
        updateHomeCardCount(deck);
      })
      .catch(() => {
        saveButton.disabled = false;
        showError(card ? "Could not update card." : "Could not add card.");
      });
  });
}

/**
 * Clones the flashcard template, fills it with card data, and attaches
 * flip, edit, and delete behavior.
 *
 * @param {{_id: string, question: string, answer: string}} card - The card data.
 * @param {Object} deck - The deck containing the card.
 * @param {string} deck._id - The deck's unique identifier.
 * @param {string} [deck.color] - The deck's hexadecimal display color.
 * @returns {HTMLLIElement} The populated flashcard list item.
 */
function createFlashcardEl(card, deck) {
  const cardEl = createCardEl(deck);

  const cardText = cardEl.querySelector(".card__text");
  const flipButton = cardEl.querySelector(".card__flip-btn");
  const editButton = cardEl.querySelector(".card__edit-btn");
  const deleteButton = cardEl.querySelector(".card__delete-btn");
  let showingAnswer = false;

  cardText.textContent = card.question;
  flipButton.addEventListener("click", () => {
    showingAnswer = !showingAnswer;
    cardText.textContent = showingAnswer ? card.answer : card.question;
    cardEl.classList.toggle("card_color_white", showingAnswer);
    flipButton.setAttribute(
      "aria-label",
      showingAnswer ? "Show question" : "Show answer",
    );
  });
  editButton.addEventListener("click", () => {
    const activeForm = deckCardList.querySelector(
      ".card__edit-form:not([hidden])",
    );
    if (!activeForm) {
      showCardForm(cardEl, deck, card);
    }
  });
  deleteButton.addEventListener("click", () => {
    requestConfirmation(
      "Are you sure you want to delete this flashcard?",
      () => {
        deleteCard(card._id)
          .then(() => {
            const cardIndex = deck.cards.indexOf(card);
            if (cardIndex !== -1) {
              deck.cards.splice(cardIndex, 1);
            }
            cardEl.remove();
            practiceButton.disabled = deck.cards.length === 0;
            updateHomeCardCount(deck);
          })
          .catch(() => {
            showError("Could not delete card.");
          });
      },
    );
  });

  return cardEl;
}

/**
 * Renders a deck's title and cards, then updates whether practice is available.
 *
 * @param {Object} deck - The deck to display.
 * @param {string} deck._id - The deck's unique identifier.
 * @param {string} deck.name - The deck's display name.
 * @param {string} [deck.color] - The deck's hexadecimal display color.
 * @param {Array<{question: string, answer: string}>} deck.cards - The deck's cards.
 * @returns {void}
 */
function renderDeckView(deck) {
  activeDeck = deck;
  deckViewTitle.textContent = deck.name;
  deckCardList.innerHTML = "";
  deck.cards.forEach((card) => {
    deckCardList.append(createFlashcardEl(card, deck));
  });
  practiceButton.disabled = deck.cards.length === 0;
}

newCardButton.addEventListener("click", () => {
  if (!activeDeck) {
    return;
  }
  const activeForm = deckCardList.querySelector(
    ".card__edit-form:not([hidden])",
  );
  if (activeForm) {
    activeForm.querySelector(".card__input:not([hidden])").focus();
    return;
  }
  const cardEl = createCardEl(activeDeck);
  deckCardList.append(cardEl);
  showCardForm(cardEl, activeDeck, null);
});

practiceButton.addEventListener("click", () => {
  if (activeDeck && activeDeck.cards.length > 0) {
    window.location.hash = `${activeDeck._id}/practice`;
  }
});

export { renderDeckView };
