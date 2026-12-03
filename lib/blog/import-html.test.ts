import { describe, expect, it } from "vitest";

import { dataUrlToFile } from "./import-html";

describe("imagem embutida no HTML", () => {
  it("vira arquivo com o tipo certo", async () => {
    const file = dataUrlToFile(`data:image/png;base64,${btoa("abc")}`);
    expect(file?.type).toBe("image/png");
    expect(file?.name).toBe("imagem.png");
    expect(await file?.text()).toBe("abc");
  });

  it("recusa endereços, SVG e base64 quebrado", () => {
    expect(dataUrlToFile("https://exemplo.com/a.png")).toBeNull();
    expect(dataUrlToFile("C:\\fotos\\a.png")).toBeNull();
    expect(dataUrlToFile(`data:image/svg;base64,${btoa("<svg/>")}`)).toBeNull();
    expect(dataUrlToFile("data:image/png;base64,@@@")).toBeNull();
  });
});
