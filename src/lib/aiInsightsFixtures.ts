import type {
  AiCorrelation,
  AiOverviewResponse,
  AiProposeActionResponse,
  AiSectionInsightsResponse,
  AiStatsResponse,
} from "./aiInsightsTypes";

/** Date demonstrative folosite exclusiv în teste unitare și Playwright. */
export const FIXTURE_BOOKINGS_INSIGHTS: AiSectionInsightsResponse = {
  section: "bookings",
  generated_at: "2026-12-24T09:30:00+00:00",
  summary: "Două aspecte cer atenție azi la rezervări.",
  insights: [
    {
      id: "bookings:no_show:2026-12-24",
      section: "bookings",
      title: "2 sosiri cu risc de neprezentare",
      message:
        "Două rezervări cu sosire azi nu au plata confirmată și nu au completat check-in-ul online. O confirmare scurtă reduce riscul de camere neocupate.",
      severity: "critical",
      score: 92,
      confidence: 0.86,
      evidence: [
        {
          label: "Plată neîncasată",
          value: "2 rezervări",
          link: { tab: "bookings", query: "status=pending" },
        },
        {
          label: "Fără check-in online",
          value: "Camerele 101, 204",
          link: null,
        },
      ],
      actions: [
        {
          id: "open",
          label: "Vezi rezervările",
          kind: "navigate",
          tab: "bookings",
          query: "status=pending",
        },
        {
          id: "remind",
          label: "Trimite memento",
          kind: "propose",
        },
      ],
      related: ["maintenance:cluster:ac_floor2"],
      first_seen: "2026-12-24T07:15:00+00:00",
    },
    {
      id: "bookings:weekend_upsell:2026-12-24",
      section: "bookings",
      title: "Cerere ridicată pentru weekendul viitor",
      message:
        "Gradul de ocupare a depășit 85% pentru camerele duble cu vedere la mare. Poți verifica propunerile de ajustare tarifară.",
      severity: "opportunity",
      score: 68,
      confidence: 0.74,
      evidence: [
        {
          label: "Ocupare weekend",
          value: "88%",
          link: { tab: "tape_chart", query: "range=weekend" },
        },
      ],
      actions: [
        {
          id: "view_reports",
          label: "Deschide rapoartele",
          kind: "navigate",
          tab: "analytics",
          query: "focus=weekend",
        },
      ],
      related: [],
      first_seen: "2026-12-24T08:00:00+00:00",
    },
  ],
};

export const FIXTURE_MAINTENANCE_INSIGHTS: AiSectionInsightsResponse = {
  section: "maintenance",
  generated_at: "2026-12-24T09:30:00+00:00",
  summary: "Un grup de sesizări tehnice la etajul 2.",
  insights: [
    {
      id: "maintenance:cluster:ac_floor2",
      section: "maintenance",
      title: "3 sesizări climatizare la etajul 2",
      message:
        "Trei camere de pe etajul 2 au semnalat zgomot la unitatea de aer condiționat în ultimele 48 de ore.",
      severity: "warning",
      score: 81,
      confidence: 0.82,
      evidence: [
        { label: "Unități afectate", value: "201, 202, 204", link: null },
      ],
      actions: [],
      related: ["reviews:theme:zgomot"],
      first_seen: "2026-12-23T18:00:00+00:00",
    },
  ],
};

export const FIXTURE_PROPOSE_RESPONSE: AiProposeActionResponse = {
  pending_action: {
    token: "tok-insight-remind-1",
    kind: "payment_reminder",
    preview:
      "Trimite memento de plată pentru rezervările #BK-101 și #BK-204. Oaspeții vor primi un email politicos cu link-ul de plată.",
    status: "pending",
    expires_in: 300,
  },
};

export const FIXTURE_OVERVIEW: AiOverviewResponse = {
  sections: {
    bookings: { count: 2, max_severity: "critical" },
    maintenance: { count: 1, max_severity: "warning" },
    reviews: { count: 3, max_severity: "opportunity" },
  },
};

export const FIXTURE_CORRELATIONS: AiCorrelation[] = [
  {
    id: "corr:noise:floor2",
    title: "Aceeași cauză probabilă la etajul 2",
    message:
      "Tichetele de climatizare de la etajul 2 se corelează cu 2 recenzii recente care menționează zgomot pe timpul nopții.",
    sections: ["maintenance", "reviews"],
    insight_ids: ["maintenance:cluster:ac_floor2", "reviews:theme:zgomot"],
    severity: "warning",
  },
];

export const FIXTURE_STATS: AiStatsResponse = {
  total: 120,
  useful: 70,
  not_relevant: 20,
  snoozed: 10,
  acceptance_rate: 0.78,
  by_section: {
    bookings: { total: 30, useful: 20, not_relevant: 5 },
    maintenance: { total: 25, useful: 18, not_relevant: 4 },
    reviews: { total: 20, useful: 14, not_relevant: 3 },
  },
};
