import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import OrderProgress from "../../pages/OrderProgress";
import { ToastProvider } from "../../components/Toast";
import { AdminLiveSyncProvider } from "../../context/AdminLiveSyncContext";

class FakeSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = 1;
  onmessage?: (event: { data: string }) => void;
  constructor() {
    FakeSocket.all.push(this);
  }
  send() {}
  close() {}
}

const realFetch = globalThis.fetch;
const realSocket = globalThis.WebSocket;
let requests = 0;
let status = 200;

beforeEach(() => {
  requests = 0;
  status = 200;
  FakeSocket.all = [];
  localStorage.clear();
  globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
  globalThis.fetch = (async () => {
    requests += 1;
    const body =
      status === 200
        ? { order_code: "RS-1", status: "new", items: [], total_amount: 50, location_label: "Camera 101" }
        : { message: "Comanda nu există." };
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
});

afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
  globalThis.WebSocket = realSocket;
});

const open = (code: string) =>
  render(
    <ToastProvider>
      <AdminLiveSyncProvider>
        <MemoryRouter initialEntries={[`/orders/${code}`]}>
          <Routes>
            <Route path="/orders/:orderCode" element={<OrderProgress />} />
          </Routes>
        </MemoryRouter>
      </AdminLiveSyncProvider>
    </ToastProvider>,
  );

describe("urmărirea comenzii", () => {
  it("arată eroarea, nu o comandă demo, când comanda nu există", async () => {
    status = 404;

    open("ORD-7783");

    expect(await screen.findByText(/comanda nu există/i)).toBeDefined();
  });

  it("reîncarcă la evenimentul live, pe canalul comun", async () => {
    open("RS-1");
    await waitFor(() => expect(requests).toBe(1));

    await act(async () => FakeSocket.all[0].onmessage?.({ data: JSON.stringify({ event: "orders_updated" }) }));

    await waitFor(() => expect(requests).toBe(2));
    expect(FakeSocket.all).toHaveLength(1);
  });
});
