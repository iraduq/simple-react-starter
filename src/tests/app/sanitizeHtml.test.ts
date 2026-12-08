import { describe, it, expect } from "bun:test";
import { sanitizeRichText } from "../../lib/sanitizeHtml";

const render = (html: string) => {
  const box = document.createElement("div");
  box.innerHTML = sanitizeRichText(html);
  return box;
};

describe("sanitizeRichText", () => {
  it.each([
    '<img src=x onerror="alert(1)">',
    "<script>alert(1)</script>",
    '<a href="javascript:alert(1)">x</a>',
    '<b onmouseover="alert(1)">x</b>',
    "<svg/onload=alert(1)>",
  ])("nu lasă să treacă %s", (payload) => {
    const elements = [...render(payload).querySelectorAll("*")];

    expect(elements.filter((el) => el.tagName !== "B" || el.attributes.length > 0)).toHaveLength(0);
  });

  it("păstrează formatarea simplă și entitățile deja codate", () => {
    const html = "<b>Total</b> <i>azi</i> <code>AB12</code> &amp; 3 &lt; 5";

    expect(sanitizeRichText(html)).toBe(html);
  });
});
