const modal = document.querySelector("#confirmation-modal");
const modalText = modal.querySelector(".modal__text");
const cancelButton = modal.querySelector(".modal__btn_type_cancel");
const confirmButton = modal.querySelector(".modal__btn_type_confirm");

let onConfirm = null;

/**
 * Closes the confirmation modal and clears its pending confirmation action.
 *
 * @returns {void}
 */
function closeModal() {
  onConfirm = null;
  modal.classList.remove("modal_visible");
}

/**
 * Opens the confirmation modal and stores the action to run on confirmation.
 *
 * @param {string} message - The confirmation prompt to display.
 * @param {() => void} callback - The action to invoke when the user confirms.
 * @returns {void}
 */
function requestConfirmation(message, callback) {
  modalText.textContent = message;
  onConfirm = callback;
  modal.classList.add("modal_visible");
}

cancelButton.addEventListener("click", closeModal);
confirmButton.addEventListener("click", () => {
  const callback = onConfirm;
  closeModal();
  if (callback) {
    callback();
  }
});

export { requestConfirmation };
