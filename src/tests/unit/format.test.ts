import { describe, it, expect } from "bun:test";
import { dayLabel, nightsBetween, ron, toISODate } from "../../lib/format";

describe("ron()", () => {
  it.each([
    [0, "0"],
    [1, "1"],
    [450, "450"],
    [1350, "1.350"],
    [1000000, "1.000.000"],
  ])("formatează %p cu separatorul românesc", (value, expected) => {
    expect(ron(value)).toContain(expected);
    expect(ron(value)).toContain("RON");
  });

  it("acceptă numere trimise ca text", () => {
    expect(ron("2500")).toContain("2.500");
  });

  it.each([[null], [undefined]])("tratează %p ca zero", (value) => {
    expect(ron(value)).toBe(ron(0));
  });

  it.each([["abc"], [Number.NaN], [Number.POSITIVE_INFINITY]])("afișează liniuță pentru %p", (value) => {
    expect(ron(value)).toBe("—");
  });

  it("nu afișează zecimale", () => {
    expect(ron(99.4)).not.toContain(",");
  });
});

describe("toISODate()", () => {
  it.each([
    [new Date(2026, 0, 1), "2026-01-01"],
    [new Date(2026, 11, 31), "2026-12-31"],
    [new Date(2028, 1, 29), "2028-02-29"],
    [new Date(2026, 5, 15, 23, 59), "2026-06-15"],
    [new Date(2026, 5, 15, 0, 1), "2026-06-15"],
  ])("păstrează ziua locală pentru %p", (date, expected) => {
    expect(toISODate(date)).toBe(expected);
  });
});

describe("dayLabel()", () => {
  it.each([[null], [undefined], [""]])("afișează liniuță pentru %p", (value) => {
    expect(dayLabel(value)).toBe("—");
  });

  it("întoarce textul original dacă nu e dată", () => {
    expect(dayLabel("curând")).toBe("curând");
  });

  it("include ziua și anul", () => {
    const label = dayLabel("2026-09-10T12:00:00Z");
    expect(label).toContain("10");
    expect(label).toContain("2026");
  });
});

describe("nightsBetween()", () => {
  it("include check-in și exclude check-out", () => {
    expect(nightsBetween("2026-09-10", "2026-09-13")).toEqual(["2026-09-10", "2026-09-11", "2026-09-12"]);
  });

  it.each([
    ["2026-09-30", "2026-10-02", 2],
    ["2026-12-31", "2027-01-01", 1],
    ["2028-02-28", "2028-03-01", 2],
    ["2026-06-01", "2026-07-01", 30],
  ])("numără nopțile de la %s la %s", (from, to, count) => {
    expect(nightsBetween(from, to)).toHaveLength(count);
  });

  it.each([
    [undefined, "2026-09-13"],
    ["2026-09-10", undefined],
    ["", ""],
    ["gresit", "2026-09-13"],
    ["2026-09-10", "gresit"],
    ["2026-09-10", "2026-09-10"],
    ["2026-09-13", "2026-09-10"],
  ])("întoarce listă goală pentru %p → %p", (from, to) => {
    expect(nightsBetween(from, to)).toEqual([]);
  });

  const inTimeZone = (zone: string, check: () => void) => {
    const previous = process.env.TZ;
    process.env.TZ = zone;
    try {
      check();
    } finally {
      if (previous === undefined) delete process.env.TZ;
      else process.env.TZ = previous;
    }
  };

  it.each(["Europe/Bucharest", "America/New_York", "UTC"])("numără corect peste schimbarea orei în %s", (zone) => {
    inTimeZone(zone, () => {
      expect(nightsBetween("2027-03-27", "2027-03-29")).toEqual(["2027-03-27", "2027-03-28"]);
      expect(nightsBetween("2027-03-13", "2027-03-15")).toEqual(["2027-03-13", "2027-03-14"]);
      expect(nightsBetween("2026-10-24", "2026-10-26")).toEqual(["2026-10-24", "2026-10-25"]);
    });
  });

  it("nu numără ziua plecării, chiar dacă ora de check-out e mai târzie", () => {
    inTimeZone("Europe/Bucharest", () => {
      expect(nightsBetween("2026-09-10T09:00:00Z", "2026-09-12T11:00:00Z")).toEqual(["2026-09-10", "2026-09-11"]);
    });
  });
});
