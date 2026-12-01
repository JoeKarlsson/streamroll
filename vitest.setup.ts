import "@testing-library/jest-dom";

// jsdom has no Web Animations API; components like the step indicator call el.animate().
if (!Element.prototype.animate) {
  Element.prototype.animate = function animate() {
    return { cancel() {}, finished: Promise.resolve() } as unknown as Animation;
  };
}
