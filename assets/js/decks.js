let fetchedDecks = [];

/**
 * Finds a deck in the in-memory collection by its unique ID.
 *
 * @param {string} deckId - The unique identifier of the deck to find.
 * @returns {Object|undefined} The matching deck object (with `_id`, `name`,
 *   `color`, and `cards` fields), or undefined if no deck with that ID is in
 *   {@link fetchedDecks}.
 */
function getDeckByID(deckId) {
  return fetchedDecks.find((deck) => deck._id === deckId);
}

/**
 * Removes the deck with the given ID from {@link fetchedDecks} in place.
 *
 * @param {string} deckId - The unique identifier of the deck to remove.
 * @returns {void}
 */
function removeDeckByID(deckId) {
  const index = fetchedDecks.findIndex((deck) => deck._id === deckId);
  if (index !== -1) {
    fetchedDecks.splice(index, 1);
  }
}

export { fetchedDecks, removeDeckByID, getDeckByID };
