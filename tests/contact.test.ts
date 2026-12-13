import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMPANY_TOPIC, recipientFor, topics, validateContact } from "@/lib/contact";

const good = { name: "Asha Juma", email: "asha@example.com", topic: "AI development", message: "Hello, I would like to discuss a project." };

describe("validateContact", () => {
  it("accepts a valid message", () => expect(validateContact(good).ok).toBe(true));
  it("rejects bad fields", () => {
    const r = validateContact({ name: "A", email: "nope", topic: "Hacking", message: "short" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["email", "message", "name", "topic"]);
  });
  it("strips CR/LF from single-line fields (header injection)", () => {
    const r = validateContact({ ...good, name: "Asha\r\nBcc: evil@example.com" });
    expect(r.ok && r.data.name.includes("\n")).toBe(false);
  });
});

describe("recipientFor", () => {
  it("routes company enquiries to ZanHybrid", () => {
    expect(topics).toContain(COMPANY_TOPIC);
    expect(recipientFor(COMPANY_TOPIC)).toBe("ibrahim@zanhybrid.co.tz");
  });
  it("routes everything else to the professional address", () => expect(recipientFor("AI development")).toBe("ibrahim@ibrahybrid.me"));
  it("respects environment overrides", () => {
    expect(recipientFor("Other", { CONTACT_TO_EMAIL: "a@b.co" })).toBe("a@b.co");
    expect(recipientFor(COMPANY_TOPIC, { CONTACT_COMPANY_TO_EMAIL: "c@d.co" })).toBe("c@d.co");
  });
});

describe("POST /api/contact", () => {
  const env = { ...process.env };
  let ipCounter = 0;
  const request = (body: Record<string, unknown>, headers: Record<string, string> = {}) =>
    new Request("https://ibrahybrid.me/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", host: "ibrahybrid.me", origin: "https://ibrahybrid.me", "x-forwarded-for": `10.0.0.${++ipCounter}`, ...headers },
      body: JSON.stringify(body),
    });
  const timed = (extra: Record<string, unknown> = {}) => ({ ...good, website: "", startedAt: Date.now() - 10_000, ...extra });

  beforeEach(() => {
    vi.resetModules();
    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_FROM_EMAIL;
  });
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });

  it("rejects cross-origin requests", async () => {
    const { POST } = await import("@/app/api/contact/route");
    expect((await POST(request(timed(), { origin: "https://evil.example" }))).status).toBe(403);
  });
  it("silently accepts honeypot submissions without sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("@/app/api/contact/route");
    const res = await POST(request(timed({ website: "http://spam" })));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects instant (bot) submissions", async () => {
    const { POST } = await import("@/app/api/contact/route");
    expect((await POST(request(timed({ startedAt: Date.now() })))).status).toBe(400);
  });
  it("returns 422 with field errors for invalid input", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const res = await POST(request(timed({ email: "bad" })));
    expect(res.status).toBe(422);
    expect((await res.json()).fields.email).toBeTruthy();
  });
  it("returns 503 not_configured when email delivery is not set up", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const res = await POST(request(timed()));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("not_configured");
  });
  it("delivers company enquiries to ZanHybrid with reply-to set to the sender", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.CONTACT_FROM_EMAIL = "IbraHybrid <contact@ibrahybrid.me>";
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("@/app/api/contact/route");
    const res = await POST(request(timed({ topic: COMPANY_TOPIC })));
    expect(res.status).toBe(200);
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sent.to).toEqual(["ibrahim@zanhybrid.co.tz"]);
    expect(sent.reply_to).toEqual(["asha@example.com"]);
  });
  it("reports delivery failures as 502", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.CONTACT_FROM_EMAIL = "IbraHybrid <contact@ibrahybrid.me>";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("err", { status: 500 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("@/app/api/contact/route");
    expect((await POST(request(timed()))).status).toBe(502);
  });
  it("rate-limits repeated messages from one address", async () => {
    const { POST } = await import("@/app/api/contact/route");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(request(timed(), { "x-forwarded-for": "192.0.2.7" }))).status);
    expect(statuses.at(-1)).toBe(429);
  });
});
