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

// jsdom does not lay out text: give ProseMirror empty measurements when it scrolls.
Range.prototype.getClientRects = function getClientRects() {
  return [] as unknown as DOMRectList;
};
Range.prototype.getBoundingClientRect = function getBoundingClientRect() {
  return new DOMRect();
};

// jsdom has no layout, so no scrolling.
Element.prototype.scrollIntoView = function scrollIntoView() {};
