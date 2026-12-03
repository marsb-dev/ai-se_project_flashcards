const baseUrl = "https://se-flashcards-api.en.tripleten-services.com/v1";
const headers = {
  "Content-Type": "application/json",
  Authorization: "01a23344-b8a7-7749-976c-7cb148308280",
};

/**
 * Parses a successful API response as JSON.
 *
 * @param {Response} res - The fetch response to process.
 * @returns {Promise<unknown>} Resolves with the parsed response body; rejects if the
 *   response is not successful or its body cannot be parsed as JSON.
 */
function processResponse(res) {
  if (res.ok) {
    return res.json();
  }
  return Promise.reject(`Error: ${res.status}`);
}

/**
 * Retrieves all decks from the decks API.
 *
 * @returns {Promise<Array<{_id: string, name: string, color?: string, cards: Array<{question: string, answer: string}>}>>}
 *   The available decks; each deck has an ID, name, optional color, and cards.
 */
function getDecks() {
  return fetch(`${baseUrl}/decks`, { headers }).then(processResponse);
}

/**
 * Deletes a deck from the decks API.
 *
 * @param {string} deckId - The ID of the deck to delete.
 * @returns {Promise<unknown>} Resolves with the parsed response body; rejects if the
 *   request fails or the response body cannot be parsed as JSON.
 */
function deleteDeck(deckId) {
  return fetch(`${baseUrl}/decks/${deckId}`, { headers, method: "DELETE" }).then(
    processResponse,
  );
}

/**
 * Creates a card through the cards API.
 *
 * @param {string} deckId - The ID of the deck that will contain the card.
 * @param {{question: string, answer: string}} cardData - The card content.
 * @returns {Promise<{_id: string, question: string, answer: string}>}
 *   The created card returned by the API.
 */
function addCard(deckId, { question, answer }) {
  return fetch(`${baseUrl}/cards/${deckId}`, {
    headers,
    method: "POST",
    body: JSON.stringify({ question, answer }),
  }).then(processResponse);
}

/**
 * Updates a card through the cards API.
 *
 * @param {string} cardId - The ID of the card to update.
 * @param {{question: string, answer: string}} cardData - The updated content.
 * @returns {Promise<{_id: string, question: string, answer: string}>}
 *   The updated card returned by the API.
 */
function updateCard(cardId, { question, answer }) {
  return fetch(`${baseUrl}/cards/${cardId}`, {
    headers,
    method: "PUT",
    body: JSON.stringify({ question, answer }),
  }).then(processResponse);
}

/**
 * Deletes a card from the cards API.
 *
 * @param {string} cardId - The ID of the card to delete.
 * @returns {Promise<unknown>} Resolves with the parsed response body; rejects if the
 *   request fails or its body cannot be parsed as JSON.
 */
function deleteCard(cardId) {
  return fetch(`${baseUrl}/cards/${cardId}`, {
    headers,
    method: "DELETE",
  }).then(processResponse);
}

/**
 * Creates a deck through the decks API.
 *
 * @param {Object} deckData - The deck data to create.
 * @param {string} deckData.name - The deck's display name.
 * @param {string} deckData.color - The deck's hexadecimal color.
 * @param {Array<{question: string, answer: string}>} deckData.cards - The deck's cards.
 * @returns {Promise<{_id: string, name: string, color?: string, cards: Array<{question: string, answer: string}>}>}
 *   The created deck returned by the API.
 */
function addDeck({ name, color, cards }) {
  return fetch(`${baseUrl}/decks`, {
    headers,
    method: "POST",
    body: JSON.stringify({ name, color, cards }),
  }).then(processResponse);
}

/**
 * Retrieves the quotes collection from the quotes API.
 *
 * @returns {Promise<unknown>} Resolves with the parsed quotes response; rejects if the
 *   request fails or the response body cannot be parsed as JSON.
 */
function getQuotes() {
  return fetch(
    "https://se-quotes-api.en.tripleten-services.com/v1/quotes",
  ).then((res) => {
    if (res.ok) {
      return res.json();
    }
    return Promise.reject(`Error: ${res.status}`);
  });
}

/**
 * Retrieves one random quote from the quotes API.
 *
 * @returns {Promise<unknown>} Resolves with the parsed quote response; rejects if the
 *   request fails or the response body cannot be parsed as JSON.
 */
function getRandomQuote() {
  return fetch(
    "https://se-quotes-api.en.tripleten-services.com/v1/quotes/random",
  ).then((res) => {
    if (res.ok) {
      return res.json();
    }
    return Promise.reject(`Error: ${res.status}`);
  });
}

/**
 * Deletes a quote by ID from the quotes API.
 *
 * @param {string} quoteID - The ID of the quote to delete.
 * @returns {Promise<unknown>} Resolves with the parsed response body; rejects if the
 *   request fails or the response body cannot be parsed as JSON.
 */
function deleteQuote(quoteID) {
  return fetch(
    `https://se-quotes-api.en.tripleten-services.com/v1/quotes/${quoteID}`,
    { method: "DELETE" },
  ).then((res) => {
    if (res.ok) {
      return res.json();
    }
    return Promise.reject(`Error: ${res.status}`);
  });
}

/**
 * Creates a quote through the quotes API.
 *
 * @param {Object} quoteData - The quote data to create.
 * @param {string} quoteData.author - The quote's author.
 * @param {string} quoteData.quote - The quote text.
 * @returns {Promise<unknown>} Resolves with the parsed response body; rejects if the
 *   request fails or the response body cannot be parsed as JSON.
 */
function addQuote({ author, quote }) {
  return fetch("https://se-quotes-api.en.tripleten-services.com/v1/quotes", {
    method: "POST",
    body: JSON.stringify({ author, quote }),
  }).then((res) => {
    if (res.ok) {
      return res.json();
    }
    return Promise.reject(`Error: ${res.status}`);
  });
}

export {
  getDecks,
  deleteDeck,
  addCard,
  updateCard,
  deleteCard,
  addDeck,
  getQuotes,
  getRandomQuote,
  deleteQuote,
  addQuote,
};
