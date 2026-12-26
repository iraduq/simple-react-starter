import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";

const signIn = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
  });

const acceptCookies = async (page: Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

const adminUser = () => ({
  json: {
    email: "admin@x.ro",
    role: "admin",
    first_name: "Radu",
    last_name: "Admin",
    permissions: ["users:read", "users:update"],
  },
});

const managerUser = () => ({
  json: {
    email: "manager@x.ro",
    role: "manager",
    first_name: "Mara",
    last_name: "Manager",
    permissions: [],
  },
});

const MOCK_ROOMS = [
  {
    id: "r-low",
    title: "Cameră Deluxe Vedere la Mare",
    description: "Balcon orientat spre răsărit.",
    price_per_night: 380,
    max_guests_adults: 2,
    max_guests_children: 1,
    size_sqm: 32,
    is_active: true,
    room_type: { name: "Deluxe" },
    images: [],
    facilities: [],
  },
  {
    id: "r-ok",
    title: "Cameră Dublă Confort",
    description: "Lumină naturală din plin.",
    price_per_night: 260,
    max_guests_adults: 2,
    max_guests_children: 0,
    size_sqm: 26,
    is_active: true,
    room_type: { name: "Standard" },
    images: [],
    facilities: [],
  },
  {
    id: "r-sold",
    title: "Suită Panoramică",
    description: "Terasă panoramică spre mare.",
    price_per_night: 590,
    max_guests_adults: 4,
    max_guests_children: 0,
    size_sqm: 52,
    is_active: true,
    room_type: { name: "Suită" },
    images: [],
    facilities: [],
  },
];

const MOCK_HINTS = {
  scope: "next_nights",
  check_in: "2027-07-14",
  check_out: "2027-07-16",
  rooms: [
    {
      room_id: "r-low",
      title: "Cameră Deluxe Vedere la Mare",
      units_total: 4,
      left: 2,
      urgency: "low",
      label: "Mai sunt 2 camere libere pe 14.07",
      tightest_night: "2027-07-14",
      booked_24h: 3,
    },
    {
      room_id: "r-ok",
      title: "Cameră Dublă Confort",
      units_total: 8,
      left: 6,
      urgency: "ok",
      label: null,
      tightest_night: null,
      booked_24h: 0,
    },
    {
      room_id: "r-sold",
      title: "Suită Panoramică",
      units_total: 2,
      left: 0,
      urgency: "sold_out",
      label: "Epuizat pe 14.07",
      tightest_night: "2027-07-14",
      booked_24h: 0,
    },
  ],
};

const MOCK_DAY_GUIDE = {
  available: true,
  day: "2027-07-15",
  headline: "Senin, până la 28°C: plajă dimineața",
  current_slot: "morning",
  summary: {
    tmax: 28,
    tmin: 19,
    rain: 5,
    uv: 8,
    condition: "sunny",
    label: "Senin",
    sunrise: "05:40",
    sunset: "20:45",
    sea_temp: 22.5,
  },
  blocks: [
    {
      slot: "morning",
      label: "Dimineața",
      time: "08:00–12:00",
      past: false,
      title: "Plajă dimineața",
      icon: "sun",
      reason: "28°C: dimineața e cel mai plăcut.",
      weather: { temp: 25, rain: 0, wind: 10, condition: "sunny" },
      suggestions: [
        {
          label: "Plaja Eforie Nord",
          kind: "beach",
          link: "/facilitati",
          note: "la 2–3 minute pe jos",
        },
      ],
    },
    {
      slot: "afternoon",
      label: "După-amiaza",
      time: "12:00–17:00",
      past: false,
      title: "Relaxare la piscină",
      icon: "spa",
      reason: "Soare puternic la prânz, ideal la umbră.",
      weather: { temp: 28, rain: 5, wind: 12, condition: "sunny" },
      suggestions: [
        {
          label: "Piscină & Spa",
          kind: "pool",
          link: "/facilitati",
          note: "prosoape la recepție",
        },
      ],
    },
    {
      slot: "evening",
      label: "Seara",
      time: "17:00–22:00",
      past: false,
      title: "Plimbare la apus",
      icon: "sunset",
      reason: "Briză calmă de seară.",
      weather: { temp: 23, rain: 0, wind: 8, condition: "cloudy" },
      suggestions: [
        {
          label: "Restaurantul hotelului",
          kind: "restaurant",
          link: "/places",
          note: "cină pe terasă",
        },
      ],
    },
  ],
  tips: ["Index UV 8: cremă cu SPF 30+ recomandată între 11:00 și 16:00."],
  outlook: [
    {
      date: "2027-07-15",
      tmax: 28,
      tmin: 19,
      rain: 5,
      condition: "sunny",
      label: "Senin",
      verdict: "Zi bună de plajă",
    },
    {
      date: "2027-07-16",
      tmax: 29,
      tmin: 20,
      rain: 0,
      condition: "sunny",
      label: "Senin",
      verdict: "Excelent pentru mare",
    },
    {
      date: "2027-07-17",
      tmax: 24,
      tmin: 18,
      rain: 45,
      condition: "rain",
      label: "Ploaie ușoară",
      verdict: "Potrivit pentru spa",
    },
  ],
  best_day: { date: "2027-07-16", tmax: 29, rain: 0 },
  source: "Open-Meteo",
  stay: { phase: "active", check_in: "2027-07-15", check_out: "2027-07-18" },
};

const MOCK_THINKING = {
  generated_at: "2026-12-26T10:00:00+00:00",
  methodology: {
    formula: "Scorul final combină impactul și urgența, ajustate de factorul de învățare.",
    impact: "Măsoară efectul asupra veniturilor sau satisfacției oaspeților.",
    urgency: "Crește când termenul limită este în următoarele ore.",
    learning: "Feedback-ul echipei ajustează factorul între 0.6 și 1.4.",
    visibility: "Maxim 5 observații pe secțiune, cele amânate sunt ascunse temporar.",
    grounding: "Fiecare observație citează dovezi reale din baza de date.",
  },
  sections: [
    {
      section: "maintenance",
      shown: 1,
      hidden: 1,
      cutoff: 0,
      candidates: [
        {
          id: "maintenance:sla:1",
          kind_key: "maintenance.sla_breach",
          title: "Tichet AC etajul 2 depășește SLA",
          message: "Camera 204 așteaptă intervenție de 4 ore.",
          severity: "critical",
          confidence: 0.92,
          detector: "sla_breach",
          score: {
            impact: 0.8,
            urgency: 0.9,
            impact_points: 44.0,
            urgency_points: 40.5,
            base: 85,
            useful: 3,
            rejected: 0,
            factor: 1.1,
            score: 94,
          },
          decision: { state: "shown", rank: 1 },
          tags: ["ac", "sla"],
          evidence: [{ label: "Timp deschis", value: "4h 12m" }],
          actions: ["Deschide tichetul"],
        },
        {
          id: "maintenance:minor:2",
          kind_key: "maintenance.minor_lamp",
          title: "Bec hol etaj 1",
          message: "Observație amânată anterior de echipă.",
          severity: "info",
          confidence: 0.75,
          detector: "minor_check",
          score: {
            impact: 0.3,
            urgency: 0.2,
            impact_points: 15.0,
            urgency_points: 10.0,
            base: 25,
            useful: 0,
            rejected: 2,
            factor: 0.8,
            score: 20,
          },
          decision: {
            state: "hidden",
            reason: "Amânat de administrator",
            verdict: "snooze",
            until: "2026-12-28T10:00:00+00:00",
          },
          tags: [],
          evidence: [{ label: "Locație", value: "Hol etaj 1" }],
          actions: [],
        },
      ],
    },
  ],
  detectors: [
    { name: "sla_breach", section: "maintenance", found: 1, ms: 18, error: null },
    { name: "broken_probe", section: "bookings", found: 0, ms: 42, error: "TypeError" },
  ],
  learning: [
    { kind_key: "maintenance.sla_breach", useful: 3, rejected: 0, factor: 1.15 },
    { kind_key: "maintenance.minor_lamp", useful: 0, rejected: 2, factor: 0.8 },
  ],
  recent_feedback: [
    {
      insight_id: "maintenance:sla:1",
      verdict: "useful",
      by: "a***@x.ro",
      at: "2026-12-26T09:15:00+00:00",
    },
  ],
  stats: {
    total: 10,
    useful: 8,
    not_relevant: 1,
    snoozed: 1,
    acceptance_rate: 0.89,
    by_section: { maintenance: { total: 5, useful: 4, not_relevant: 1 } },
  },
  correlations: [
    {
      id: "corr:ac:reviews",
      title: "Climatizare etaj 2 corelată cu recenzii",
      message: "Tichetele AC coincid cu 2 recenzii recente.",
      sections: ["maintenance", "reviews"],
      insight_ids: ["maintenance:sla:1"],
      severity: "warning",
    },
  ],
};

const MOCK_EVAL_REPORT = {
  generated_at: "2026-12-26T10:30:00+00:00",
  duration_ms: 412,
  overall: { excludes: "rag_retrieval", total: 53, passed: 52, accuracy: 0.981 },
  suites: [
    {
      id: "dates",
      title: "Parsare date română",
      description: "Verifică extragerea perioadelor din limbaj natural.",
      total: 12,
      passed: 12,
      accuracy: 1.0,
      ms: 28,
      failures: [],
    },
    {
      id: "smart_search",
      title: "Căutare inteligentă camere",
      description: "Testează potrivirea criteriilor și bugetelor.",
      total: 10,
      passed: 9,
      accuracy: 0.9,
      ms: 95,
      failures: [
        {
          input: "cu jacuzzi și saună",
          expected: "features=[jacuzzi, sauna]",
          got: "features=[jacuzzi]",
        },
      ],
    },
    {
      id: "rag_retrieval",
      title: "Căutare bază de cunoștințe",
      description: "Evaluează regăsirea pasajelor relevante.",
      total: 60,
      passed: 54,
      accuracy: 0.9,
      ms: 210,
      failures: [],
      hit_at_1: 0.78,
      hit_at_k: 0.92,
      mrr: 0.84,
      avg_ms: 14,
      by_lang: {
        ro: { total: 30, hit_at_1: 0.83, hit_at_k: 0.97, mrr: 0.89 },
        en: { total: 20, hit_at_1: 0.75, hit_at_k: 0.9, mrr: 0.81 },
        de: { total: 10, hit_at_1: 0.7, hit_at_k: 0.8, mrr: 0.75 },
      },
    },
  ],
  stored_llm_eval: {
    file: "eval_rag_2026.json",
    date: "2026-12-20",
    variants: [
      {
        variant: "lexical",
        hit_at_1: 0.65,
        hit_at_k: 0.82,
        mrr: 0.72,
        avg_ms: 6,
        answers: {
          total: 60,
          answered: 58,
          accuracy: 0.81,
          errors: 2,
          avg_ms: 1240,
        },
      },
      {
        variant: "hibrid + embeddings",
        hit_at_1: 0.82,
        hit_at_k: 0.95,
        mrr: 0.88,
        avg_ms: 18,
        answers: {
          total: 60,
          answered: 60,
          accuracy: 0.93,
          errors: 0,
          avg_ms: 1310,
        },
      },
    ],
  },
  live_feedback: {
    total: 40,
    useful: 32,
    not_relevant: 5,
    snoozed: 3,
    acceptance_rate: 0.86,
    by_section: { bookings: { total: 20, useful: 17, not_relevant: 3 } },
  },
  note: "Raport generat automat pe serverul Hotel Radu pentru audit și documentație.",
};

test.describe("1. Căutarea AI (SmartSearch v2)", () => {
  for (const width of [1440, 375]) {
    test(`afișează understood, notes, match_percent, scarcity și link cu date (${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 860 });
      const errors = collectPageErrors(page);

      await mockApi(page, {
        "/rooms": () => ({ json: MOCK_ROOMS }),
        "/api/availability/hints": () => ({ json: MOCK_HINTS }),
        "/rooms/search/smart": () => ({
          json: {
            engine: "ai",
            understood: ["2 persoane", "sub 400 lei/noapte", "Balcon"],
            notes: ["vedere la stele"],
            message: null,
            criteria: { guests: 2, max_price: 400 },
            results: [
              {
                room_id: "r-low",
                title: "Cameră Deluxe Vedere la Mare",
                image_url: null,
                price_per_night: 380,
                capacity: 3,
                check_in: "2027-07-15",
                check_out: "2027-07-17",
                matches: ["Liberă 15.07 – 17.07", "Balcon: apare în dotări"],
                misses: ["Jacuzzi: nu apare"],
                score: 4,
                match_percent: 92,
                why: "Se potrivește pentru că are balcon și se încadrează în buget.",
                rooms_left: 2,
                urgency: "low",
                left_label: "Mai sunt 2 camere libere pe 15.07",
                booked_24h: 2,
              },
            ],
            alternatives: [],
          },
        }),
      });

      await page.goto("/camere");
      await acceptCookies(page);

      const search = page.getByRole("region", { name: "Căutare inteligentă" });
      await search
        .getByPlaceholder("Spune-ne ce cauți, cu cuvintele tale")
        .fill("weekendul acesta pentru doi, cu balcon și vedere la stele");
      await search.getByRole("button", { name: "Caută cu AI" }).click();

      await expect(search.getByText("înțeles de AI")).toBeVisible();
      await expect(search.getByText("Nu pot verifica:")).toBeVisible();
      await expect(search.getByText("vedere la stele")).toBeVisible();
      await expect(search.getByLabel("Potrivire 92%")).toBeVisible();
      await expect(
        search.getByText("Se potrivește pentru că are balcon și se încadrează în buget."),
      ).toBeVisible();
      await expect(search.getByText("Mai sunt 2 camere libere pe 15.07")).toBeVisible();
      await expect(search.getByText("Rezervată de 2 ori în ultimele 24 h")).toBeVisible();

      const whyToggle = search.getByRole("button", { name: "De ce această cameră" });
      await expect(whyToggle).toHaveAttribute("aria-expanded", "true");
      await whyToggle.click();
      await expect(whyToggle).toHaveAttribute("aria-expanded", "false");
      await whyToggle.click();
      await expect(search.getByText("Balcon: apare în dotări")).toBeVisible();

      await expect(search.getByRole("link", { name: "Vezi camera" })).toHaveAttribute(
        "href",
        "/camere/r-low?check_in=2027-07-15&check_out=2027-07-17&adults=2",
      );

      await expectNoHorizontalScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test("afișează alternatives („Ce se întâmplă dacă…”) când nu există rezultate directe și 429 calm", async ({
    page,
  }) => {
    let calls = 0;
    await mockApi(page, {
      "/rooms": () => ({ json: MOCK_ROOMS }),
      "/api/availability/hints": () => ({ json: MOCK_HINTS }),
      "/rooms/search/smart": () => {
        calls += 1;
        if (calls === 2) {
          return { status: 429, json: { detail: "Too many requests" } };
        }
        return {
          json: {
            engine: "rules",
            understood: ["sub 200 lei/noapte"],
            notes: [],
            message: "Nu am găsit nicio cameră sub 200 lei.",
            results: [],
            alternatives: [
              {
                change: "Dacă bugetul ar fi 300 lei pe noapte",
                results: [
                  {
                    room_id: "r-ok",
                    title: "Cameră Dublă Confort",
                    image_url: null,
                    price_per_night: 260,
                    capacity: 2,
                    check_in: null,
                    check_out: null,
                    matches: ["260 RON / noapte"],
                    misses: [],
                    match_percent: 80,
                    why: "Cea mai apropiată opțiune ca tarif.",
                    urgency: "ok",
                    left_label: null,
                    booked_24h: 0,
                  },
                ],
              },
            ],
          },
        };
      },
    });

    await page.goto("/camere");
    await acceptCookies(page);

    const search = page.getByRole("region", { name: "Căutare inteligentă" });
    await search.getByRole("button", { name: "cea mai ieftină cameră pentru un cuplu" }).click();

    await expect(search.getByText("înțeles prin reguli")).toBeVisible();
    await expect(search.getByText("Nu am găsit nicio cameră sub 200 lei.")).toBeVisible();
    await expect(search.getByText("Ce se întâmplă dacă…")).toBeVisible();
    await expect(search.getByText("Dacă bugetul ar fi 300 lei pe noapte")).toBeVisible();
    await expect(search.getByText("Cameră Dublă Confort")).toBeVisible();

    // A doua căutare -> 429
    await search.getByRole("button", { name: "Caută cu AI" }).click();
    await expect(
      search.getByText("Prea multe căutări, încearcă peste un minut"),
    ).toBeVisible();
  });
});

test.describe("2. ScarcityBadge — apare doar la low / sold_out cu un singur request", () => {
  test("afișează chip doar pe camerele low și sold_out pe /camere", async ({ page }) => {
    const seen = await mockApi(page, {
      "/rooms": () => ({ json: MOCK_ROOMS }),
      "/api/availability/hints": () => ({ json: MOCK_HINTS }),
    });

    await page.goto("/camere");
    await acceptCookies(page);

    await expect(page.getByText("Mai sunt 2 camere libere pe 14.07")).toBeVisible();
    await expect(page.getByText("Rezervată de 3 ori în ultimele 24 h")).toBeVisible();
    await expect(page.getByText("Epuizat pe 14.07")).toBeVisible();

    // Exact 2 badge-uri (low + sold_out), niciunul pentru r-ok
    await expect(page.locator("[data-scarcity-badge]")).toHaveCount(2);

    // Un singur request partajat pentru toate cardurile
    const hintCalls = seen.filter((r) => r.path === "/api/availability/hints");
    expect(hintCalls.length).toBe(1);
  });
});

test.describe("3. Ghidul zilei în portalul de sejur (/sejur)", () => {
  const MOCK_PORTAL_SESSION = {
    unit_id: "u1",
    unit_number: "204",
    floor: 2,
    room_title: "Cameră Deluxe Vedere la Mare",
    room_state: "occupied",
    clean_status: "clean",
    housekeeping_mode: "normal",
    booking_code: "STAY777",
    booking_status: "confirmed",
    is_checked_in: true,
    stay_window: "active",
    access_unavailable: false,
    guest_name: "Andrei Popescu",
    check_in: "2027-07-15",
    check_out: "2027-07-18",
    access_pin: "482916",
    wifi: { ssid: "HotelRadu_5G", password: "mare", security: "WPA2", qr_payload: null },
    open_tickets: [],
  };

  for (const width of [1440, 375]) {
    test(`afișează Ghidul zilei tale și permite schimbarea zilei (${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 860 });
      const errors = collectPageErrors(page);
      const seen = await mockApi(page, {
        "/api/guest-portal/session": () => ({ json: MOCK_PORTAL_SESSION }),
        "/api/guest-portal/day-guide": () => ({ json: MOCK_DAY_GUIDE }),
      });

      await page.goto("/sejur/STAY777");
      await acceptCookies(page);

      const guide = page.getByRole("region", { name: "Ghidul zilei tale" });
      await expect(guide).toBeVisible();
      await expect(guide.getByText("Senin, până la 28°C: plajă dimineața")).toBeVisible();
      await expect(guide.getByText("Marea 22.5°C")).toBeVisible();
      await expect(guide.getByText("Apus 20:45")).toBeVisible();
      await expect(guide.getByText("Acum")).toBeVisible();
      await expect(guide.getByText("Cea mai bună zi: Vineri")).toBeVisible();
      await expect(guide.getByText("Prognoză Open-Meteo")).toBeVisible();

      // Schimbare zi din selector
      await guide.getByRole("button", { name: /Vin, 16\.07/i }).first().click();
      const dayCalls = seen.filter((r) => r.path === "/api/guest-portal/day-guide");
      expect(dayCalls.length).toBeGreaterThanOrEqual(2);

      await expectNoHorizontalScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test("afișează card calm cu Reîncearcă atunci când available === false", async ({ page }) => {
    await mockApi(page, {
      "/api/guest-portal/session": () => ({ json: MOCK_PORTAL_SESSION }),
      "/api/guest-portal/day-guide": () => ({
        json: {
          available: false,
          message: "Prognoza meteo este temporar indisponibilă.",
        },
      }),
    });

    await page.goto("/sejur/STAY777");
    await acceptCookies(page);

    const guide = page.getByRole("region", { name: "Ghidul zilei tale" });
    await expect(
      guide.getByText("Prognoza meteo este temporar indisponibilă."),
    ).toBeVisible();
    await expect(guide.getByRole("button", { name: "Reîncearcă" })).toBeVisible();
  });
});

test.describe("4 & 5. Admin: Cum gândește AI-ul & Evaluare AI", () => {
  for (const width of [1440, 375]) {
    test(`Cum gândește AI-ul afișează formula, filtrele, detectoarele și învățarea (${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 860 });
      const errors = collectPageErrors(page);
      await signIn(page);

      await mockApi(page, {
        "/auth/me": adminUser,
        "/api/ai-insights/overview": () => ({ json: { sections: {} } }),
        "/api/ai-insights/thinking": () => ({ json: MOCK_THINKING }),
      });

      await page.goto("/admin?tab=ai_thinking");
      await acceptCookies(page);

      await expect(page.getByRole("heading", { name: "Cum gândește AI-ul" })).toBeVisible();
      await expect(page.getByText("Formula de prioritizare")).toBeVisible();
      await expect(
        page.getByRole("button", { name: /Tichet AC etajul 2 depășește SLA/ }),
      ).toBeVisible();
      await expect(page.getByText("Climatizare etaj 2 corelată cu recenzii")).toBeVisible();
      await expect(page.getByText("TypeError")).toBeVisible();
      await expect(page.getByText("Ce a învățat din feedback")).toBeVisible();

      // Filtru „Doar ascunse” lasă doar observația ascunsă
      await page.getByLabel("Doar ascunse").check();
      await expect(
        page.getByRole("button", { name: /Bec hol etaj 1/ }),
      ).toBeVisible();

      await expectNoHorizontalScroll(page);
      expect(errors).toEqual([]);
    });

    test(`Evaluare AI afișează inelul global, suitele, comparația RAG și rulează din nou (${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 860 });
      const errors = collectPageErrors(page);
      await signIn(page);

      let runCalls = 0;
      await mockApi(page, {
        "/auth/me": adminUser,
        "/api/ai-insights/overview": () => ({ json: { sections: {} } }),
        "/api/ai-eval/report": () => ({ json: MOCK_EVAL_REPORT }),
        "/api/ai-eval/report/run": () => {
          runCalls += 1;
          if (runCalls === 2) {
            return { status: 429, json: { detail: "Rate limit" } };
          }
          return { json: MOCK_EVAL_REPORT };
        },
      });

      await page.goto("/admin?tab=ai_eval");
      await acceptCookies(page);

      await expect(page.getByRole("heading", { name: "Evaluare AI" })).toBeVisible();
      await expect(page.getByText("52 din 53 verificări trecute")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Căutarea în baza de cunoștințe" }),
      ).toBeVisible();
      await expect(page.getByText("60 de întrebări și este un set mic")).toBeVisible();
      await expect(page.getByText("hibrid + embeddings").first()).toBeVisible();
      await expect(page.getByText("Calitatea observațiilor AI")).toBeVisible();

      // Deschide cazuri eșuate pe suita smart_search
      await page.getByRole("button", { name: /Cazuri eșuate \(1\)/ }).click();
      await expect(page.getByText("cu jacuzzi și saună")).toBeVisible();

      // Rulează din nou (ok) + a doua oară (429 calm)
      await page.getByRole("button", { name: "Rulează din nou" }).click();
      expect(runCalls).toBe(1);
      await page.getByRole("button", { name: "Rulează din nou" }).click();
      await expect(page.getByText(/limită 3 rulări pe minut/i)).toBeVisible();

      await expect(page.getByRole("button", { name: "Descarcă JSON" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Printează" })).toBeVisible();

      await expectNoHorizontalScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test("rolul manager vede Cum gândește AI-ul, dar nu vede Evaluare AI", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      "/auth/me": managerUser,
      "/api/ai-insights/overview": () => ({ json: { sections: {} } }),
      "/api/ai-insights/thinking": () => ({ json: MOCK_THINKING }),
    });

    await page.goto("/admin?tab=ai_thinking");
    await acceptCookies(page);

    await expect(page.locator('[data-admin-tab="ai_thinking"]').first()).toBeVisible();
    await expect(page.locator('[data-admin-tab="ai_eval"]')).toHaveCount(0);
  });
});
