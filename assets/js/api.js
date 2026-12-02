const baseUrl = "https://se-flashcards-api.en.tripleten-services.com/v1";
const headers = {
  "Content-Type": "application/json",
  Authorization: "01a23344-b8a7-7749-976c-7cb148308280",
};

function processResponse(res) {
  if (res.ok) {
    return res.json();
  }
  return Promise.reject(`Error: ${res.status}`);
}

function getDecks() {
  return fetch(`${baseUrl}/decks`, { headers }).then(processResponse);
}

/**
 * Deletes a deck by its ID.
 *
 * @param {string} deckId - The ID of the deck to delete.
 * @returns {Promise<unknown>} Resolves with the parsed response JSON; rejects if the request
 *   fails, the response is not OK, or the response body cannot be parsed as JSON.
 */
function deleteDeck(deckId) {
  return fetch(`${baseUrl}/decks/${deckId}`, { headers, method: "DELETE" }).then(
    processResponse,
  );
}

function addDeck({ name, color, cards }) {
  return fetch(`${baseUrl}/decks`, {
    headers,
    method: "POST",
    body: JSON.stringify({ name, color, cards }),
  }).then(processResponse);
}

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

// Not implemented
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

// Not implemented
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
  addDeck,
  getQuotes,
  getRandomQuote,
  deleteQuote,
  addQuote,
};
