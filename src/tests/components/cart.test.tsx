import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { CartProvider, useCart } from "../../context/CartContext";
import { mockFetch, restoreFetch } from "../helpers/mockFetch";

const KEY = "casa_esy_room_service_cart";
const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>;
const cart = () => renderHook(() => useCart(), { wrapper });

const SOUP = { id: 1, title: "Supă", price: 18.5 };
const PIZZA = { id: 2, title: "Pizza", price: "42.20" };

beforeEach(() => {
  localStorage.clear();
  mockFetch();
});
afterEach(() => {
  cleanup();
  restoreFetch();
});

describe("coșul de room service (vizitator)", () => {
  it("pornește gol", () => {
    const { result } = cart();
    expect(result.current.totalCount).toBe(0);
    expect(result.current.subtotalAmount).toBe(0);
  });

  it("adună produsele și calculează subtotalul fără erori de virgulă", () => {
    const { result } = cart();
    act(() => result.current.addItem(SOUP));
    act(() => result.current.addItem(SOUP));
    act(() => result.current.addItem(PIZZA));
    expect(result.current.totalCount).toBe(3);
    expect(result.current.subtotalAmount).toBe(79.2);
    expect(result.current.cartLines).toHaveLength(2);
  });

  it("decItem scade cantitatea și șterge produsul la zero", () => {
    const { result } = cart();
    act(() => result.current.addItem(SOUP));
    act(() => result.current.addItem(SOUP));
    act(() => result.current.decItem(1));
    expect(result.current.totalCount).toBe(1);
    act(() => result.current.decItem(1));
    expect(result.current.cartLines).toHaveLength(0);
  });

  it("decItem și removeItem pe un produs lipsă nu fac nimic", () => {
    const { result } = cart();
    act(() => result.current.addItem(SOUP));
    act(() => result.current.decItem(99));
    act(() => result.current.removeItem(99));
    expect(result.current.totalCount).toBe(1);
  });

  it("removeItem șterge toată cantitatea", () => {
    const { result } = cart();
    act(() => result.current.addItem(SOUP));
    act(() => result.current.addItem(SOUP));
    act(() => result.current.removeItem(1));
    expect(result.current.totalCount).toBe(0);
  });

  it("salvează coșul și îl regăsește la revenire", () => {
    const first = cart();
    act(() => first.result.current.addItem(SOUP));
    first.unmount();
    expect(cart().result.current.totalCount).toBe(1);
  });

  it("clearCart golește și memoria locală", () => {
    const { result } = cart();
    act(() => result.current.addItem(SOUP));
    act(() => result.current.clearCart());
    expect(result.current.totalCount).toBe(0);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it.each([
    ["nu-e-json"],
    ["[]"],
    ["null"],
    ['{"1":{"id":1,"title":"x","price":"5","qty":1}}'],
    ['{"1":{"id":"1","title":"x","price":5,"qty":0}}'],
    ['{"1":null}'],
  ])("ignoră un coș salvat corupt: %s", (raw) => {
    localStorage.setItem(KEY, raw);
    expect(cart().result.current.totalCount).toBe(0);
  });

  it("useCart în afara providerului aruncă o eroare clară", () => {
    const error = console.error;
    console.error = () => {};
    try {
      expect(() => renderHook(() => useCart())).toThrow("CartProvider");
    } finally {
      console.error = error;
    }
  });
});
