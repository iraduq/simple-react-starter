/** Conversație vocală hands-free: detectează când omul a terminat de vorbit (fără să apese nimic). */

export type TurnConfig = {
  /** Nivel (0–1) peste care considerăm că se vorbește. */
  threshold: number;
  /** Cât de lungă trebuie să fie liniștea ca să încheiem replica. */
  silenceMs: number;
  /** Cât să fi vorbit minim ca replica să conteze (nu doar un zgomot). */
  minSpeechMs: number;
  /** Durata maximă a unei replici. */
  maxMs: number;
  /** După cât timp fără nicio vorbă renunțăm la ascultare. */
  noSpeechMs: number;
};

export const DEFAULT_TURN_CONFIG: TurnConfig = {
  threshold: 0.045,
  silenceMs: 1300,
  minSpeechMs: 350,
  maxMs: 30_000,
  noSpeechMs: 9000,
};

export type TurnVerdict = "listening" | "end" | "no-speech" | "max";

/** Nivelul sonor (RMS, 0–1) dintr-un buffer de timp-domeniu de la AnalyserNode (octeți 0–255, liniștea e 128). */
export function rmsLevel(samples: Uint8Array): number {
  if (!samples.length) return 0;
  let sum = 0;
  for (const s of samples) {
    const v = (s - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / samples.length);
}

export function createTurnDetector(config: TurnConfig = DEFAULT_TURN_CONFIG) {
  let startedAt: number | null = null;
  let speechMs = 0;
  let lastTick: number | null = null;
  let lastVoiceAt: number | null = null;

  return {
    /** Se apelează periodic cu nivelul curent și ora (ms); întoarce ce trebuie făcut. */
    push(level: number, now: number): TurnVerdict {
      if (startedAt === null) startedAt = now;
      const dt = lastTick === null ? 0 : now - lastTick;
      lastTick = now;
      if (level >= config.threshold) {
        speechMs += dt;
        lastVoiceAt = now;
      }
      if (now - startedAt >= config.maxMs) return "max";
      const spoke = speechMs >= config.minSpeechMs;
      if (!spoke) return now - startedAt >= config.noSpeechMs ? "no-speech" : "listening";
      return lastVoiceAt !== null && now - lastVoiceAt >= config.silenceMs ? "end" : "listening";
    },
  };
}
