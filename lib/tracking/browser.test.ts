import { afterEach, describe, expect, it, vi } from "vitest";

/** Carrega o módulo com Meta e GA4 configurados e um navegador de mentira. */
async function load(cookie: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "1");
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TESTE");
  const fbq = vi.fn();
  const gtag = vi.fn();
  const store = new Map<string, string>();
  vi.stubGlobal("window", { fbq, gtag });
  vi.stubGlobal("document", { cookie });
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
  return { ...(await import("./browser")), fbq, gtag };
}

describe("evento de cadastro", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("vai à Meta como CompleteRegistration e ao GA4 como sign_up, sem dados", async () => {
    const { trackEvent, fbq, gtag } = await load("cc_consent=granted");
    trackEvent("CompleteRegistration");
    expect(fbq).toHaveBeenCalledWith(
      "track",
      "CompleteRegistration",
      {},
      undefined,
    );
    expect(gtag).toHaveBeenCalledWith("event", "sign_up", {});
  });

  it("não envia nada sem o aceite dos cookies", async () => {
    const { trackEvent, fbq, gtag } = await load("cc_consent=denied");
    trackEvent("CompleteRegistration");
    expect(fbq).not.toHaveBeenCalled();
    expect(gtag).not.toHaveBeenCalled();
  });

  it("marca o cadastro uma vez por sessão", async () => {
    const { markSignUpSent } = await load("cc_consent=granted");
    expect(markSignUpSent()).toBe(true);
    expect(markSignUpSent()).toBe(false);
  });
});
