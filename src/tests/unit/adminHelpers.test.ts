import { describe, it, expect } from "bun:test";
import { dateFmt, dateTimeFmt, errMsg, imageUrl, json, list, money, nights } from "../../lib/admin";

describe("list(): normalizează răspunsurile paginate", () => {
  it("lasă un array neschimbat", () => {
    expect(list<number>([1, 2])).toEqual([1, 2]);
  });

  it.each(["items", "results", "data", "rows"])("extrage lista din cheia %s", (key) => {
    expect(list<number>({ [key]: [7] })).toEqual([7]);
  });

  it.each([[null], [undefined], [5], ["text"], [{}], [{ items: "nu" }]])("întoarce [] pentru %p", (value) => {
    expect(list(value)).toEqual([]);
  });

  it("preferă items față de data", () => {
    expect(list<number>({ data: [2], items: [1] })).toEqual([1]);
  });
});

describe("nights()", () => {
  it.each([
    ["2026-09-10", "2026-09-11", 1],
    ["2026-09-10", "2026-09-17", 7],
    ["2026-12-30", "2027-01-02", 3],
    ["2027-03-27", "2027-03-29", 2],
    ["2026-09-10", "2026-09-10", 0],
    ["2026-09-12", "2026-09-10", 0],
  ])("%s → %s = %p", (from, to, expected) => {
    expect(nights(from, to)).toBe(expected);
  });

  it.each([
    [null, "2026-09-10"],
    ["2026-09-10", null],
    [undefined, undefined],
  ])("întoarce 0 când lipsește o dată (%p, %p)", (from, to) => {
    expect(nights(from, to)).toBe(0);
  });
});

describe("formatare pentru admin", () => {
  it.each([[null], [undefined], [0]])("money(%p) înseamnă zero lei", (value) => {
    expect(money(value)).toContain("0");
  });

  it("money() grupează miile", () => {
    expect(money(12500)).toContain("12.500");
  });

  it.each([[null], [undefined], [""]])("dateFmt și dateTimeFmt afișează liniuță pentru %p", (value) => {
    expect(dateFmt(value)).toBe("—");
    expect(dateTimeFmt(value)).toBe("—");
  });

  it("dateTimeFmt include și ora, dateFmt nu", () => {
    const iso = "2026-09-10T14:35:00";
    expect(dateTimeFmt(iso)).toContain("14:35");
    expect(dateFmt(iso)).not.toContain("14:35");
  });
});

describe("utilitare", () => {
  it("imageUrl preferă url, apoi image_url, apoi text gol", () => {
    expect(imageUrl({ id: 1, url: "a", image_url: "b" })).toBe("a");
    expect(imageUrl({ id: 1, image_url: "b" })).toBe("b");
    expect(imageUrl({ id: 1 })).toBe("");
  });

  it("errMsg ia mesajul unei erori", () => {
    expect(errMsg(new Error("rupt"))).toBe("rupt");
  });

  it.each([["text"], [null], [{ message: "x" }]])("errMsg(%p) dă mesajul generic", (value) => {
    expect(errMsg(value)).toBe("A apărut o eroare");
  });

  it("json serializează corpul cererii", () => {
    expect(JSON.parse(json({ a: 1, b: [2] }))).toEqual({ a: 1, b: [2] });
  });
});
