import { describe, it, expect } from "bun:test";
import { detectTopicsFromPath, emitSyncMutation, subscribeToBroadcastSync, TAB_ID, type SyncMessage } from "../../lib/broadcastSync";

describe("detectTopicsFromPath", () => {
  it.each([
    ["/rooms/facilities", "nomenclature"],
    ["/rooms/1/units/2", "units"],
    ["/rooms/1/pricing-rules", "pricing"],
    ["/rooms/1", "rooms"],
    ["/bookings/5/cancel", "bookings"],
    ["/lost-found/3", "lost_found"],
    ["/lost_found", "lost_found"],
    ["/pricing/seasons", "pricing"],
    ["/places/4", "places"],
    ["/menu/items", "menu"],
    ["/orders/cart", "orders"],
    ["/users/9", "users"],
    ["/smartlocks/1", "smartlocks"],
    ["/doors/1/open", "smartlocks"],
    ["/analytics/x", "analytics"],
    ["/audit/logs", "audit"],
    ["/ceva-necunoscut", "all"],
    ["", "all"],
  ])("%s anunță subiectul %s", (path, topic) => {
    expect(detectTopicsFromPath(path)).toContain(topic as never);
  });

  it("nu ține cont de majuscule", () => {
    expect(detectTopicsFromPath("/BOOKINGS")).toContain("bookings");
  });

  it("o rezervare actualizează și camerele ocupate", () => {
    expect(detectTopicsFromPath("/bookings")).toEqual(["bookings", "units", "smartlocks", "audit", "analytics"]);
  });
});

describe("emitSyncMutation", () => {
  const capture = (action: () => void) => {
    const received: SyncMessage[] = [];
    const unsubscribe = subscribeToBroadcastSync((msg) => received.push(msg));
    try {
      action();
    } finally {
      unsubscribe();
    }
    return received;
  };

  it("anunță abonații din același tab", () => {
    const [msg] = capture(() => emitSyncMutation("/orders", { action: "POST" }));
    expect(msg.topics).toEqual(["orders", "loyalty"]);
    expect(msg.action).toBe("POST");
    expect(msg.sourceTabId).toBe(TAB_ID);
  });

  it("acceptă un singur subiect sau o listă", () => {
    expect(capture(() => emitSyncMutation("rooms"))[0].topics).toEqual(["rooms"]);
    expect(capture(() => emitSyncMutation(["menu", "places"]))[0].topics).toEqual(["menu", "places"]);
  });

  it("după dezabonare nu mai primește nimic", () => {
    let count = 0;
    const unsubscribe = subscribeToBroadcastSync(() => count++);
    unsubscribe();
    emitSyncMutation("rooms");
    expect(count).toBe(0);
  });

  it("un abonat care aruncă eroare nu îi blochează pe ceilalți", () => {
    const warn = console.warn;
    console.warn = () => {};
    let reached = false;
    const first = subscribeToBroadcastSync(() => {
      throw new Error("stricat");
    });
    const second = subscribeToBroadcastSync(() => (reached = true));
    try {
      emitSyncMutation("rooms");
    } finally {
      first();
      second();
      console.warn = warn;
    }
    expect(reached).toBe(true);
  });
});
