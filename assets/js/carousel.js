let eventController;

/**
 * Renders a deck in the practice carousel and registers its controls.
 * Previous carousel listeners are removed before the new deck is rendered.
 *
 * @param {Object} decks - The deck to render.
 * @param {string} decks.name - The deck's display name.
 * @param {string} [decks.color] - The deck's hexadecimal display color.
 * @param {Array<{question: string, answer: string}>} decks.cards - The deck's cards.
 * @returns {void}
 */
function renderCarouselView(decks) {
  let currentIndex = 0;
  let isFlipped = false;
  eventController?.abort();
  eventController = new AbortController();

  const carouselEl = document.querySelector(".carousel");
  const sectionTitle = carouselEl.querySelector(".carousel__title");
  const cardText = carouselEl.querySelector(".carousel__card_text");
  const cardElement = carouselEl.querySelector(".carousel__card");
  const leftBtn = carouselEl.querySelector(".carousel__btn_type_left");
  const flipBtn = carouselEl.querySelector(".carousel__btn_type_flip");
  const rightBtn = carouselEl.querySelector(".carousel__btn_type_right");

  /**
   * Marks a carousel navigation button as disabled in both the DOM and UI.
   *
   * @param {HTMLButtonElement} buttonEl - The button to disable.
   * @returns {void}
   */
  function disableButton(buttonEl) {
    buttonEl.classList.add("carousel__btn_disabled");
    buttonEl.disabled = true;
  }

  /**
   * Enables a carousel navigation button and removes its disabled styling.
   *
   * @param {HTMLButtonElement} buttonEl - The button to enable.
   * @returns {void}
   */
  function enableButton(buttonEl) {
    buttonEl.classList.remove("carousel__btn_disabled");
    buttonEl.removeAttribute("disabled");
  }

  /**
   * Enables or disables the previous and next buttons for the current card index.
   *
   * @returns {void}
   */
  function updateArrows() {
    if (currentIndex === 0) {
      disableButton(leftBtn);
    } else {
      enableButton(leftBtn);
    }

    if (currentIndex === decks.cards.length - 1) {
      disableButton(rightBtn);
    } else {
      enableButton(rightBtn);
    }
  }

  /**
   * Updates the title, visible side, card color, and navigation state.
   *
   * @returns {void}
   */
  function updateDisplay() {
    const card = decks.cards[currentIndex];
    sectionTitle.textContent = `${decks.name} \u00b7 ${currentIndex + 1} of ${decks.cards.length}`;
    cardText.textContent = isFlipped ? card.answer : card.question;
    if (isFlipped) {
      cardElement.classList.add("carousel__card_color_white");
      cardElement.style.backgroundColor = "";
    } else {
      cardElement.classList.remove("carousel__card_color_white");
      cardElement.style.backgroundColor = decks.color || "";
    }
    updateArrows();
  }

  rightBtn.addEventListener("click", () => {
    if (currentIndex < decks.cards.length - 1) {
      currentIndex++;
      isFlipped = false;
      updateDisplay();
    }
  }, { signal: eventController.signal });

  leftBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      isFlipped = false;
      updateDisplay();
    }
  }, { signal: eventController.signal });

  flipBtn.addEventListener("click", () => {
    isFlipped = !isFlipped;
    updateDisplay();
  }, { signal: eventController.signal });

  updateDisplay();
}

export { renderCarouselView };
