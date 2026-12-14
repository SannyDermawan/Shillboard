import { describe, expect, it } from "vitest";
import { maskSignature } from "../format";

describe("maskSignature", () => {
  it("hides phone numbers and long digit runs", () => {
    expect(maskSignature("Agus never DM first ( 089619820616 )")).toBe("Agus never DM first");
    expect(maskSignature("Call me +62 812-3456-7890 now")).toBe("Call me ••• now");
  });
  it("keeps short numbers and ordinary names", () => {
    expect(maskSignature("phoenixOG")).toBe("phoenixOG");
    expect(maskSignature("Team 2026")).toBe("Team 2026");
    expect(maskSignature("SKYRIM | OWNER OF @SKYRIMCALL")).toBe("SKYRIM | OWNER OF @SKYRIMCALL");
  });
});
