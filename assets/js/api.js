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

export { getDecks, getQuotes, getRandomQuote, deleteQuote, addQuote };
