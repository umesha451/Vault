import "@testing-library/jest-dom";

import "~community/common/i18n/i18n";

// jsdom has no modal <dialog>: open/close by toggling the attribute.
HTMLDialogElement.prototype.showModal = function showModal(
  this: HTMLDialogElement
) {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
  this.removeAttribute("open");
};
