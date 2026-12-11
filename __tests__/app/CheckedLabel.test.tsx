import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { CheckedLabel } from "@/app/_components/home/CheckedLabel";

// What Chrome's page translation does: every bare text node becomes <font><font>translated</font></font>.
function translatePage(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const outer = document.createElement("font");
    const inner = document.createElement("font");
    inner.textContent = node.nodeValue!.toUpperCase();
    outer.append(inner);
    node.replaceWith(outer);
  }
}

describe("CheckedLabel", () => {
  it("adds the checkmark on a translated page without React's insertBefore crash", () => {
    const { container, rerender } = render(<button><CheckedLabel active={false} label="Cinematic" /></button>);
    translatePage(container);
    expect(() => rerender(<button><CheckedLabel active label="Cinematic" /></button>)).not.toThrow();
    expect(container.textContent).toBe("✓ CINEMATIC");
  });
});
