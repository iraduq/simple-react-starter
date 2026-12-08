import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { AdminLiveSyncProvider } from "../../context/AdminLiveSyncContext";
import { notifySessionChange } from "../../lib/auth";
import { clearAuthSession, markAuthSession } from "../../lib/session";

class FakeSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static last: FakeSocket;
  readyState = 0;
  sent: string[] = [];
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onclose?: () => void;
  constructor() {
    FakeSocket.last = this;
  }
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    this.readyState = 3;
  }
  open() {
    this.readyState = FakeSocket.OPEN;
    this.onopen?.();
  }
}

const realFetch = globalThis.fetch;
const realSocket = globalThis.WebSocket;
let paths: string[] = [];

beforeEach(() => {
  paths = [];
  localStorage.clear();
  globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    paths.push(String(input).replace(/^.*\/api/, ""));
    return new Response(JSON.stringify({ ticket: "t1" }), { headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
});

afterEach(() => {
  cleanup();
  clearAuthSession();
  globalThis.fetch = realFetch;
  globalThis.WebSocket = realSocket;
});

const connect = async () => {
  render(<AdminLiveSyncProvider>app</AdminLiveSyncProvider>);
  await act(async () => FakeSocket.last.open());
  return FakeSocket.last;
};

describe("canalul live", () => {
  it("un utilizator conectat se identifică printr-un tichet", async () => {
    markAuthSession();

    const socket = await connect();

    await waitFor(() => expect(socket.sent).toContain("auth:t1"));
    expect(paths).toContain("/ws/ticket");
  });

  it("un vizitator anonim nu cere tichet", async () => {
    const socket = await connect();

    expect(paths).toEqual([]);
    expect(socket.sent).toEqual([]);
  });

  it("după login pe aceeași pagină se identifică", async () => {
    const socket = await connect();

    markAuthSession();
    await act(async () => notifySessionChange());

    await waitFor(() => expect(socket.sent).toEqual(["auth:t1"]));
  });

  it("după deconectare renunță la drepturi", async () => {
    markAuthSession();
    const socket = await connect();
    await waitFor(() => expect(socket.sent).toContain("auth:t1"));

    clearAuthSession();
    await act(async () => notifySessionChange());

    expect(socket.sent.at(-1)).toBe("auth:");
  });
});
