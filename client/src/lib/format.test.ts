import { describe, expect, it } from "vitest";
import {
  emiForPrincipal,
  formatPrice,
  formatPriceCompact,
  formatRupees,
  priceCeilingFromEmi
} from "./format";

describe("formatRupees", () => {
  it("formats full Indian-grouped amounts with no decimals", () => {
    expect(formatRupees(5175000)).toBe("₹51,75,000");
    expect(formatRupees(4275000)).toBe("₹42,75,000");
  });
});

describe("formatPriceCompact", () => {
  it("uses Lakh above one lakh and Cr above one crore", () => {
    expect(formatPriceCompact(5175000)).toBe("₹51.75 Lakh");
    expect(formatPriceCompact(15900000)).toBe("₹1.59 Cr");
    expect(formatPriceCompact(5200000)).toBe("₹52 Lakh");
    expect(formatPriceCompact(99999)).toBe("₹99,999");
  });

  it("promotes amounts that round up to 100 Lakh into crore", () => {
    expect(formatPriceCompact(9999999)).toBe("₹1 Cr");
    expect(formatPriceCompact(9995000)).toBe("₹99.95 Lakh");
  });

  it("trims trailing zeros in the fraction", () => {
    expect(formatPriceCompact(15000000)).toBe("₹1.5 Cr");
    expect(formatPriceCompact(1050000)).toBe("₹10.5 Lakh");
  });
});

describe("formatPrice", () => {
  it("pairs the headline with the exact full amount from the same integer", () => {
    expect(formatPrice(5175000)).toEqual({ headline: "₹51.75 Lakh", full: "₹51,75,000" });
  });
});

describe("EMI helpers", () => {
  it("computes a standard amortising EMI", () => {
    const emi = emiForPrincipal(1200000, 0, 12);
    expect(emi).toBe(100000);
    expect(emiForPrincipal(1200000, 12, 12)).toBeGreaterThan(100000);
  });

  it("inverts EMI back to an affordable price ceiling", () => {
    const ceiling = priceCeilingFromEmi({
      monthlyEmi: 50000,
      downPayment: 500000,
      annualRatePercent: 0,
      tenureMonths: 12
    });
    expect(ceiling).toBe(1100000);
  });
});
