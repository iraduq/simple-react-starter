import { describe, it, expect } from "bun:test";
import { createTurnDetector, rmsLevel } from "../../lib/voiceConversation";

const cfg = { threshold: 0.05, silenceMs: 1200, minSpeechMs: 300, maxMs: 20000, noSpeechMs: 8000 };

/** Alimentează detectorul cu un nivel constant, la fiecare 100 ms, și întoarce ultimul verdict. */
function feed(d: ReturnType<typeof createTurnDetector>, from: number, to: number, level: number) {
  let verdict = "listening";
  for (let t = from; t <= to; t += 100) verdict = d.push(level, t);
  return verdict;
}

describe("voiceConversation: detectarea sfârșitului de replică", () => {
  it("rmsLevel e 0 pentru liniște și crește cu amplitudinea", () => {
    expect(rmsLevel(new Uint8Array([128, 128, 128, 128]))).toBe(0);
    expect(rmsLevel(new Uint8Array([255, 0, 255, 0]))).toBeGreaterThan(0.9);
    expect(rmsLevel(new Uint8Array([]))).toBe(0);
  });

  it("nu încheie replica cât timp omul vorbește", () => {
    const d = createTurnDetector(cfg);
    expect(feed(d, 0, 5000, 0.3)).toBe("listening");
  });

  it("încheie replica după liniște, dar numai după ce s-a vorbit", () => {
    const d = createTurnDetector(cfg);
    feed(d, 0, 1000, 0.3);
    expect(feed(d, 1100, 1900, 0.0)).toBe("listening"); // pauză scurtă între cuvinte
    expect(feed(d, 2000, 2400, 0.0)).toBe("end");
  });

  it("o pauză scurtă în mijlocul propoziției nu taie replica", () => {
    const d = createTurnDetector(cfg);
    feed(d, 0, 1000, 0.3);
    feed(d, 1100, 1800, 0.0);
    expect(feed(d, 1900, 3000, 0.3)).toBe("listening");
  });

  it("un zgomot sub pragul minim de vorbire nu contează ca replică", () => {
    const d = createTurnDetector(cfg);
    d.push(0.3, 0);
    d.push(0.3, 100); // doar 100 ms
    expect(feed(d, 200, 2500, 0.0)).toBe("listening");
  });

  it("renunță dacă nu vorbește nimeni un timp", () => {
    const d = createTurnDetector(cfg);
    expect(feed(d, 0, 7900, 0.0)).toBe("listening");
    expect(feed(d, 8000, 8100, 0.0)).toBe("no-speech");
  });

  it("taie replica foarte lungă la limita maximă", () => {
    const d = createTurnDetector(cfg);
    expect(feed(d, 0, 19900, 0.3)).toBe("listening");
    expect(feed(d, 20000, 20100, 0.3)).toBe("max");
  });
});
