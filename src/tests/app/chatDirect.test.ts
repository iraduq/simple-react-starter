import { describe, it, expect } from "bun:test";
import { aiChatBase } from "../../lib/config";

describe("adresa pentru mesajele AI", () => {
  it("pe site merge direct la server, fiindcă proxy-ul Netlify taie răspunsurile lungi", () => {
    expect(aiChatBase("licentaradu.netlify.app")).toBe("https://backend-licenta-i0lr.onrender.com/api/chat");
    expect(aiChatBase("deploy-preview-4--licentaradu.netlify.app")).toBe("https://backend-licenta-i0lr.onrender.com/api/chat");
  });

  it("local rămâne pe proxy, ca să nu ajungă din greșeală în producție", () => {
    expect(aiChatBase("localhost")).toBe("/api/api/chat");
    expect(aiChatBase("192.168.1.20")).toBe("/api/api/chat");
  });
});
