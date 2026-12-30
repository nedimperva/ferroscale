import { createHash } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAuthHandoff } from "@/lib/sync/sync-handoff-store";
import { unsealSyncSession } from "@/lib/sync/sync-session";
import { SYNC_AUTH_RESULT_STORAGE_KEY } from "@/lib/sync/keys";
import { SYNC_SCOPE } from "@/lib/sync/sync-shared";
import { POST as start } from "./start/route";
import { GET as callback } from "./callback/route";
import { GET as poll } from "./poll/route";

const BASE = "https://ferroscale.example";
const AUTH = "/api/sync/google/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ACCOUNT_URL = "https://openidconnect.googleapis.com/v1/userinfo";

const now = new Date("2026-01-01T12:00:00Z");
const fetchMock = vi.fn<typeof fetch>();

function request(path: string, params: Record<string, string> = {}) {
  const url = new URL(AUTH + path, BASE);
  url.search = new URLSearchParams(params).toString();
  return new NextRequest(url);
}

async function begin() {
  const response = await start(new NextRequest(BASE + AUTH + "/start", { method: "POST" }));
  expect(response.status).toBe(200);
  return await response.json() as { ok: boolean; authRequestId: string; authUrl: string; expiresAt: string };
}

async function pollResult(id: string) {
  const response = await poll(request("/poll", { authRequestId: id }));
  expect(response.status).toBe(200);
  return await response.json();
}

describe("Google OAuth start, callback and poll routes", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    vi.stubEnv("GOOGLE_CLIENT_ID", "synthetic-client");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "synthetic-secret");
    vi.stubEnv("SYNC_SESSION_SECRET", "synthetic-session-secret");
    globalThis.__ferroscaleAuthHandoffStore = new Map();
    fetchMock.mockReset().mockRejectedValue(new Error("Unexpected outbound request in OAuth test"));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    globalThis.__ferroscaleAuthHandoffStore = undefined;
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("creates distinct state ids and S256 challenges with a ten-minute pending handoff", async () => {
    const first = await begin();
    const second = await begin();
    expect(first.ok).toBe(true);
    expect(first.authRequestId).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(second.authRequestId).not.toBe(first.authRequestId);
    expect(first.expiresAt).toBe("2026-01-01T12:10:00.000Z");
    const url = new URL(first.authUrl);
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "synthetic-client",
      redirect_uri: BASE + AUTH + "/callback",
      response_type: "code",
      access_type: "offline",
      scope: SYNC_SCOPE,
      state: first.authRequestId,
      code_challenge_method: "S256",
    });
    const pending = getAuthHandoff(first.authRequestId);
    if (!pending || pending.kind !== "pending") throw new Error("No pending handoff");
    expect(pending.codeVerifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(url.searchParams.get("code_challenge")).toBe(
      createHash("sha256").update(pending.codeVerifier).digest("base64url"),
    );
    expect(first.authUrl).not.toContain(pending.codeVerifier);
    expect(JSON.stringify(first)).not.toContain("synthetic-secret");
    expect(await pollResult(first.authRequestId)).toEqual({ ok: true, status: "pending" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a controlled error when auth is not configured", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    const response = await start(new NextRequest(BASE + AUTH + "/start", { method: "POST" }));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ message: "Missing GOOGLE_CLIENT_ID" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects missing and mismatched state without disturbing the legitimate handoff", async () => {
    const { authRequestId } = await begin();
    const missing = await callback(request("/callback", { code: "fake-code" }));
    expect(await missing.text()).toContain("missing state");
    const wrong = await callback(request("/callback", { code: "fake-code", state: "wrong-state" }));
    expect(await wrong.text()).toContain("sign-in request expired");
    expect(await pollResult(authRequestId)).toEqual({ ok: true, status: "pending" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an expired handoff at its advertised deadline", async () => {
    const { authRequestId } = await begin();
    vi.setSystemTime(new Date("2026-01-01T12:10:00Z"));
    const response = await callback(request("/callback", { code: "fake-code", state: authRequestId }));
    expect(await response.text()).toContain("sign-in request expired");
    expect(getAuthHandoff(authRequestId)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [{ error: "access_denied" }, "cancelled or failed", "access_denied"],
    [{}, "did not return an authorization code", "Missing authorization code"],
  ] as const)("reports a cancelled or incomplete callback exactly once", async (params, html, message) => {
    const { authRequestId } = await begin();
    const response = await callback(request("/callback", { ...params, state: authRequestId }));
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(await response.text()).toContain(html);
    expect(await pollResult(authRequestId)).toEqual({ ok: true, status: "error", message });
    expect(await pollResult(authRequestId)).toEqual({ ok: true, status: "pending" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles rejected exchange and never seals a session without a refresh token", async () => {
    const rejected = await begin();
    fetchMock.mockResolvedValueOnce(new Response("invalid_grant", { status: 400 }));
    const denied = await callback(request("/callback", { code: "fake-code", state: rejected.authRequestId }));
    expect(await denied.text()).toContain("sign-in failed");
    expect(await pollResult(rejected.authRequestId)).toMatchObject({ status: "error" });

    const missingRefresh = await begin();
    fetchMock.mockResolvedValueOnce(Response.json({ access_token: "fake-access" }));
    const response = await callback(request("/callback", { code: "fake-code", state: missingRefresh.authRequestId }));
    expect(await response.text()).toContain("sign-in failed");
    expect(await pollResult(missingRefresh.authRequestId)).toEqual({
      ok: true, status: "error", message: "Google did not return a refresh token",
    });
    // Neither failure may reach userinfo.
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([TOKEN_URL, TOKEN_URL]);
  });

  it("uses the original PKCE verifier, seals the session, escapes inline JSON and rejects replay", async () => {
    const { authRequestId } = await begin();
    const pending = getAuthHandoff(authRequestId);
    if (!pending || pending.kind !== "pending") throw new Error("No pending handoff");
    const accountEmail = "x</script><script>alert(1)</script>&\u2028\u2029@example.invalid";
    fetchMock
      .mockResolvedValueOnce(Response.json({
        access_token: "fake-access", refresh_token: "fake-refresh", scope: "test-scope",
      }))
      .mockResolvedValueOnce(Response.json({ email: accountEmail, sub: "fake-sub" }));

    const response = await callback(request("/callback", { code: "fake-code", state: authRequestId }));
    const body = await response.text();
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(body).toContain("Google Drive is connected");
    expect(body).not.toContain("fake-refresh");
    expect(body).not.toContain("fake-access");
    expect(body).not.toContain(accountEmail);
    expect(body).not.toContain("<script>alert(1)</script>");
    expect(body.match(/<script>/gi)).toHaveLength(1);
    expect(body.match(/<\/script>/gi)).toHaveLength(1);
    const embedded = body.match(/var payload=(.+?);try\{/);
    expect(embedded).not.toBeNull();
    const inline = JSON.parse(embedded![1]);
    expect(body).toContain(JSON.stringify(SYNC_AUTH_RESULT_STORAGE_KEY));

    const [tokenRequest, accountRequest] = fetchMock.mock.calls;
    expect(tokenRequest[0]).toBe(TOKEN_URL);
    expect(tokenRequest[1]?.method).toBe("POST");
    expect(Object.fromEntries(new URLSearchParams(String(tokenRequest[1]?.body)))).toEqual({
      code: "fake-code",
      code_verifier: pending.codeVerifier,
      client_id: "synthetic-client",
      client_secret: "synthetic-secret",
      grant_type: "authorization_code",
      redirect_uri: BASE + AUTH + "/callback",
    });
    expect(accountRequest[0]).toBe(ACCOUNT_URL);
    expect(new Headers(accountRequest[1]?.headers).get("Authorization")).toBe("Bearer fake-access");
    const replay = await callback(request("/callback", { code: "fake-code", state: authRequestId }));
    expect(await replay.text()).toContain("sign-in request expired");
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const result = await pollResult(authRequestId);
    expect(result).toEqual(inline);
    expect(result).toMatchObject({
      ok: true, status: "complete",
      session: { provider: "google", accountEmail, accountSub: "fake-sub" },
    });
    expect(unsealSyncSession(result.session.sessionToken)).toMatchObject({
      refreshToken: "fake-refresh", accountEmail, accountSub: "fake-sub", scope: "test-scope",
    });
    expect(await pollResult(authRequestId)).toEqual({ ok: true, status: "pending" });
    const consumedReplay = await callback(request("/callback", { code: "fake-code", state: authRequestId }));
    expect(await consumedReplay.text()).toContain("sign-in request expired");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
