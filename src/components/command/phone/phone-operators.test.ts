import { describe, expect, it } from "vitest";
import { insertPhoneOperator } from "./phone-operators";

describe("insertPhoneOperator", () => {
  it("attaches m directly to a trailing number and adds a space", () => {
    expect(insertPhoneOperator("hea120 6", "m")).toBe("hea120 6m ");
    expect(insertPhoneOperator("hea120 2.5 ", "m")).toBe("hea120 2.5m ");
  });

  it("does not double-append m when a length unit is already present", () => {
    expect(insertPhoneOperator("hea120 6m", "m")).toBe("hea120 6m ");
    expect(insertPhoneOperator("hea120 600mm", "m")).toBe("hea120 600mm ");
  });

  it("starts a new x or @ token with a separating space", () => {
    expect(insertPhoneOperator("hea120 6m", "x")).toBe("hea120 6m x");
    expect(insertPhoneOperator("hea120 6m ", "x")).toBe("hea120 6m x");
    expect(insertPhoneOperator("hea120 6m x2", "@")).toBe("hea120 6m x2 @");
  });

  it("does not duplicate a trailing x or @", () => {
    expect(insertPhoneOperator("hea120 6m x", "x")).toBe("hea120 6m x");
    expect(insertPhoneOperator("hea120 6m @", "@")).toBe("hea120 6m @");
  });

  it("uses + to append another item cleanly", () => {
    expect(insertPhoneOperator("hea120 6m x2", "+")).toBe("hea120 6m x2 + ");
    expect(insertPhoneOperator("hea120 6m x2 + ", "+")).toBe("hea120 6m x2 + ");
  });
});
