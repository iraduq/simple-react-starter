/** Teste de contract: fiecare serviciu cere adresa, metoda și corpul pe care le așteaptă backend-ul. */
import { describe, it, expect, afterEach, beforeEach } from "bun:test";
import { jsonResponse, mockFetch, restoreFetch } from "../helpers/mockFetch";
import { ApiError } from "../../lib/api";
import { getBusinessCompare, getConversionFunnel, getMonthlyReport, getPricingForecast } from "../../services/analyticsService";
import { httpErrorMessage } from "../../services/apiClient";
import { forgotPassword, resetPassword } from "../../services/authService";
import { cancelBooking, createBooking, myBookings } from "../../services/bookingsService";
import { activateUnit, getHousekeepingUnits, updateUnitHousekeeping } from "../../services/housekeepingService";
import { getFullMenu, getPlace, lei, listPlaces, menuForPlace, placeDescription, placeImage } from "../../services/placesService";
import { calculatePrice, getRoomPricing, ratePlanFactor } from "../../services/pricingService";
import { getRoom, getRoomCalendar, listRooms, searchAvailability, toUtcIso, unavailableDates } from "../../services/roomsService";

beforeEach(() => localStorage.clear());
afterEach(restoreFetch);

describe("analyticsService", () => {
  it.each([
    [getMonthlyReport, "/api/chat/admin/reports/business-monthly?year=2026&month=9"],
    [getBusinessCompare, "/api/chat/admin/analytics/business-compare?year=2026&month=9"],
    [getConversionFunnel, "/api/chat/admin/analytics/conversion-funnel?year=2026&month=9"],
    [getPricingForecast, "/api/chat/admin/reports/pricing-forecast?target_year=2026&target_month=9"],
  ])("cere raportul corect", async (fn, expected) => {
    const calls = mockFetch();
    await fn(2026, 9);
    expect(calls[0].path).toBe(expected);
    expect(calls[0].method).toBe("GET");
  });
});

describe("authService", () => {
  it("forgotPassword trimite doar emailul", async () => {
    const calls = mockFetch();
    await forgotPassword("ana@x.ro");
    expect(calls[0]).toMatchObject({ path: "/auth/forgot-password", method: "POST", body: { email: "ana@x.ro" } });
  });

  it("resetPassword trimite email, cod și parolă nouă", async () => {
    const calls = mockFetch();
    await resetPassword("ana@x.ro", "123456", "Parola123!");
    expect(calls[0]).toMatchObject({
      path: "/auth/reset-password",
      method: "POST",
      body: { email: "ana@x.ro", code: "123456", new_password: "Parola123!" },
    });
  });
});

describe("bookingsService", () => {
  it("myBookings citește rezervările proprii", async () => {
    const calls = mockFetch(() => jsonResponse(200, [{ id: 1 }]));
    expect(await myBookings()).toHaveLength(1);
    expect(calls[0].path).toBe("/bookings/my-bookings");
  });

  it("cancelBooking face POST pe rezervarea cerută", async () => {
    const calls = mockFetch();
    await cancelBooking(42);
    expect(calls[0]).toMatchObject({ path: "/bookings/42/cancel", method: "POST" });
  });

  it("createBooking trimite datele rezervării", async () => {
    const calls = mockFetch();
    await createBooking({ room_id: "r1", adults: 2 });
    expect(calls[0]).toMatchObject({ path: "/bookings", method: "POST", body: { room_id: "r1", adults: 2 } });
  });

  it("propagă mesajul serverului la eroare", async () => {
    mockFetch(() => jsonResponse(409, { detail: "Camera nu mai e liberă." }));
    await expect(createBooking({})).rejects.toThrow("Camera nu mai e liberă.");
  });
});

describe("housekeepingService", () => {
  it("fără filtre nu adaugă query string", async () => {
    const calls = mockFetch(() => jsonResponse(200, []));
    await getHousekeepingUnits();
    expect(calls[0].path).toBe("/housekeeping/units");
  });

  it("trimite filtrele alese", async () => {
    const calls = mockFetch(() => jsonResponse(200, []));
    await getHousekeepingUnits({ page: 2, limit: 10, status: "cleaning", floor: 3, search: "A1" });
    expect(calls[0].path).toBe("/housekeeping/units?page=2&limit=10&status=cleaning&floor=3&search=A1");
  });

  it("ignoră filtrele „all”", async () => {
    const calls = mockFetch(() => jsonResponse(200, []));
    await getHousekeepingUnits({ status: "all", floor: "all" });
    expect(calls[0].path).toBe("/housekeeping/units");
  });

  it("updateUnitHousekeeping face PATCH cu noul status", async () => {
    const calls = mockFetch();
    await updateUnitHousekeeping("u1", { clean_status: "dirty" });
    expect(calls[0]).toMatchObject({ path: "/housekeeping/units/u1/status", method: "PATCH", body: { clean_status: "dirty" } });
  });

  it("activateUnit marchează camera activă și curată", async () => {
    const calls = mockFetch();
    await activateUnit("u2");
    expect(calls[0].body).toEqual({ status: "active", clean_status: "clean" });
  });
});

describe("placesService", () => {
  it.each([["items"], ["data"], ["places"]])("citește locațiile din cheia %s", async (key) => {
    mockFetch(() => jsonResponse(200, { [key]: [{ id: 1, is_active: true }] }));
    expect(await listPlaces()).toHaveLength(1);
  });

  it("ascunde locațiile inactive", async () => {
    mockFetch(() => jsonResponse(200, [{ id: 1 }, { id: 2, is_active: false }, { id: 3, is_active: true }]));
    expect((await listPlaces()).map((p) => p.id)).toEqual([1, 3] as never);
  });

  it("getPlace cere locația după id", async () => {
    const calls = mockFetch();
    await getPlace("p9");
    expect(calls[0].path).toBe("/places/p9");
  });

  it("getFullMenu filtrează, sortează și completează items", async () => {
    mockFetch(() =>
      jsonResponse(200, [
        { id: "b", display_order: 2, items: [{ id: 1 }] },
        { id: "x", display_order: 0, is_active: false },
        { id: "a", display_order: 1 },
      ]),
    );
    const menu = await getFullMenu();
    expect(menu.map((c) => String(c.id))).toEqual(["a", "b"]);
    expect(menu[0].items).toEqual([]);
  });

  it("menuForPlace folosește place_id când există", () => {
    const menu = [{ id: 1, place_id: 7 }, { id: 2, place_id: 8 }] as never[];
    expect(menuForPlace(menu, { id: "7", category: "spa" } as never)).toHaveLength(1);
  });

  it.each([
    ["Restaurant", 1],
    ["bar", 1],
    ["plaja", 1],
    ["spa", 0],
  ])("fără place_id, categoria %s primește %p categorii de meniu", (category, count) => {
    expect(menuForPlace([{ id: 1 }] as never[], { id: 1, category } as never)).toHaveLength(count);
  });

  it("alege descrierea și imaginea disponibile", () => {
    expect(placeDescription({ desc_text: "a", desc: "b" } as never)).toBe("a");
    expect(placeDescription({ desc: "b" } as never)).toBe("b");
    expect(placeDescription({} as never)).toBe("");
    expect(placeImage({ img: "i.jpg" } as never)).toBe("i.jpg");
    expect(placeImage({ images: [{ image_url: "g.jpg" }] } as never)).toBe("g.jpg");
    expect(placeImage({} as never)).toBe("");
  });

  it.each([
    [34, "34,00 lei"],
    ["12.5", "12,50 lei"],
    [null, "0,00 lei"],
    [1234.567, "1.234,57 lei"],
    ["abc", "—"],
  ])("lei(%p) = %s", (value, expected) => {
    expect(lei(value)).toBe(expected);
  });
});

describe("roomsService", () => {
  it("toUtcIso transformă data în miezul nopții UTC", () => {
    expect(toUtcIso("2026-09-10")).toBe("2026-09-10T00:00:00.000Z");
  });

  it("searchAvailability completează valorile implicite", async () => {
    const calls = mockFetch(() => jsonResponse(200, []));
    await searchAvailability({ check_in: "2026-09-10", check_out: "2026-09-12", adults: 2, children: 0 });
    expect(calls[0].body).toEqual({
      check_in: "2026-09-10T00:00:00.000Z",
      check_out: "2026-09-12T00:00:00.000Z",
      adults: 2,
      children: 0,
      min_price: null,
      max_price: null,
      facility_ids: [],
      sort_by: "price",
    });
  });

  it("searchAvailability nu rescrie datele deja ISO", async () => {
    const calls = mockFetch(() => jsonResponse(200, []));
    await searchAvailability({ check_in: "2026-09-10T12:00:00Z", check_out: "2026-09-12T10:00:00Z", adults: 1, children: 1 });
    expect(calls[0].body).toMatchObject({ check_in: "2026-09-10T12:00:00Z", check_out: "2026-09-12T10:00:00Z" });
  });

  it("listRooms și getRoom cer adresele corecte", async () => {
    const calls = mockFetch();
    await listRooms();
    await getRoom(5);
    expect(calls.map((c) => c.path)).toEqual(["/rooms", "/rooms/5"]);
  });

  it.each([
    [[{ date: "2026-09-10" }]],
    [{ entries: [{ date: "2026-09-10" }, { price: 1 }, null] }],
  ])("getRoomCalendar acceptă ambele formate", async (body) => {
    const calls = mockFetch(() => jsonResponse(200, body));
    expect(await getRoomCalendar("r1", "2026-09-01", "2026-09-30")).toEqual([{ date: "2026-09-10" }]);
    expect(calls[0].path).toBe("/rooms/r1/calendar?start_date=2026-09-01&end_date=2026-09-30");
  });

  it("unavailableDates reține zilele blocate sau indisponibile", () => {
    const blocked = unavailableDates([
      { date: "2026-09-10T00:00:00Z", is_blocked: true },
      { date: "2026-09-11", is_available: false },
      { date: "2026-09-12", is_available: true },
      { date: "2026-09-13" },
    ]);
    expect([...blocked]).toEqual(["2026-09-10", "2026-09-11"]);
  });
});

describe("pricingService", () => {
  it("getRoomPricing trimite datele ISO și opțiunile", async () => {
    const calls = mockFetch();
    await getRoomPricing("r1", "2026-09-10", "2026-09-12", "non_refundable", 3, 1);
    const query = new URL(calls[0].url, "http://x").searchParams;
    expect(query.get("check_in")).toBe("2026-09-10T00:00:00.000Z");
    expect(query.get("plan_code")).toBe("non_refundable");
    expect(query.get("adults")).toBe("3");
    expect(query.get("extra_guests")).toBe("1");
  });

  it("calculatePrice folosește valorile implicite", async () => {
    const calls = mockFetch();
    await calculatePrice({ room_type_id: 4, date: "2026-09-10" });
    const query = new URL(calls[0].url, "http://x").searchParams;
    expect(Object.fromEntries(query)).toEqual({
      room_type_id: "4",
      date: "2026-09-10",
      length_of_stay: "1",
      plan_code: "flexible",
      adults: "2",
      extra_guests: "0",
    });
  });

  it("ratePlanFactor pentru planul flexibil nu face cereri", async () => {
    const calls = mockFetch();
    expect(await ratePlanFactor(1, "2026-09-10", 2, "flexible", 2)).toBe(1);
    expect(calls).toHaveLength(0);
  });

  it("ratePlanFactor raportează planul la tariful flexibil", async () => {
    mockFetch((c) => jsonResponse(200, { price: c.url.includes("plan_code=flexible") ? 200 : 170 }));
    expect(await ratePlanFactor(1, "2026-09-11", 2, "non_refundable", 2)).toBeCloseTo(0.85);
  });

  it("ratePlanFactor nu împarte la zero", async () => {
    mockFetch(() => jsonResponse(200, { price: 0 }));
    expect(await ratePlanFactor(1, "2026-09-12", 2, "breakfast", 2)).toBe(1);
  });
});

describe("httpErrorMessage", () => {
  it.each([
    [401, "Trebuie să fii autentificat."],
    [403, "Nu ai permisiunea necesară."],
    [404, "Resursa nu a fost găsită."],
  ])("traduce statusul %p", (status, expected) => {
    expect(httpErrorMessage(new ApiError("x", status), "implicit")).toBe(expected);
  });

  it("la 422 arată detaliul serverului", () => {
    expect(httpErrorMessage(new ApiError("email invalid", 422), "implicit")).toBe("email invalid");
    expect(httpErrorMessage(new ApiError("", 422), "implicit")).toBe("Datele trimise nu sunt valide.");
  });

  it("folosește mesajul de rezervă când nu are altul", () => {
    expect(httpErrorMessage(new ApiError("", 500), "implicit")).toBe("implicit");
    expect(httpErrorMessage("ceva", "implicit")).toBe("implicit");
    expect(httpErrorMessage(new Error("rețea"), "implicit")).toBe("rețea");
  });
});
