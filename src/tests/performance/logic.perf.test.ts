/** Praguri generoase: prind regresii de ordin de mărime, nu variații ale mașinii. */
import { describe, it, expect } from "bun:test";
import { list } from "../../lib/admin";
import { detectTopicsFromPath } from "../../lib/broadcastSync";
import { nightsBetween, ron } from "../../lib/format";
import { sanitizeRichText } from "../../lib/sanitizeHtml";
import { unavailableDates } from "../../services/roomsService";

const timed = (fn: () => void) => {
  const start = performance.now();
  fn();
  return performance.now() - start;
};

describe("performanța logicii", () => {
  it("formatează 10.000 de prețuri sub 500 ms", () => {
    expect(timed(() => { for (let i = 0; i < 10_000; i++) ron(i); })).toBeLessThan(500);
  });

  it("calculează un sejur de un an sub 100 ms", () => {
    expect(timed(() => nightsBetween("2026-01-01", "2027-01-01"))).toBeLessThan(100);
  });

  it("curăță un text de 1 MB sub 300 ms", () => {
    const big = "<script>x</script> text ".repeat(45_000);
    expect(timed(() => sanitizeRichText(big))).toBeLessThan(300);
  });

  it("clasifică 50.000 de adrese sub 500 ms", () => {
    expect(timed(() => { for (let i = 0; i < 50_000; i++) detectTopicsFromPath(`/rooms/${i}/units`); })).toBeLessThan(500);
  });

  it("procesează un calendar de 10.000 de zile sub 200 ms", () => {
    const days = Array.from({ length: 10_000 }, (_, i) => ({ date: `d${i}`.padEnd(10, "0"), is_blocked: i % 2 === 0 }));
    expect(timed(() => unavailableDates(days))).toBeLessThan(200);
  });

  it("normalizează 100.000 de răspunsuri sub 200 ms", () => {
    const payload = { items: [1, 2, 3] };
    expect(timed(() => { for (let i = 0; i < 100_000; i++) list(payload); })).toBeLessThan(200);
  });
});
