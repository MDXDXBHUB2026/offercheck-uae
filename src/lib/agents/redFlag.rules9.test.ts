import { describe, expect, it } from "vitest";
import { runManager } from "./manager";

// Rules v3 (owner-approved 2026-12-01): RF-001 for two items only, GAP-9 (gift card, voucher or
// prepaid card as payment) and GAP-10 (a cost deducted from the first salary or wages). Tuned cases,
// written with the fix, not blind.
const rf001 = (text: string) => {
  const result = runManager(text);
  return {
    score: result.risk.score,
    counted: result.findings.filter((f) => f.severity !== "info").map((f) => f.source),
    info: result.findings.filter((f) => f.severity === "info").map((f) => f.source),
  };
};

describe("GAP-9: a gift card, voucher or prepaid card as payment", () => {
  it.each([
    "Buy a 500 AED Google Play gift card and send the codes to confirm your interview slot.",
    "Pay for the interview by sending us a Google Play gift card code on WhatsApp.",
    "Purchase two Amazon vouchers of AED 100 each and send photos of the scratch cards.",
    "Send the gift card numbers to this WhatsApp number to confirm your slot.",
  ])("fires RF-001: %s", (text) => {
    expect(rf001(text)).toEqual({ score: 60, counted: ["RF-001"], info: [] });
  });

  it.each([
    "You will receive a gift card after completing your probation.",
    "A one-time gift voucher of AED 100 is added to your first salary.",
    "Send us your OTP code to verify your account.",
  ])("does not fire RF-001: %s", (text) => {
    expect(rf001(text).counted).not.toContain("RF-001");
  });

  it("a gift-card scam warning stays a 0-point warning finding", () => {
    expect(rf001("We never ask you to buy a gift card. Report anyone who does.")).toEqual({
      score: 0,
      counted: [],
      info: ["RF-001-W"],
    });
  });
});

describe("GAP-10: a cost deducted from the first salary or wages", () => {
  it.each([
    "No fee now. After joining we deduct AED 1500 from your first salary for visa processing.",
    "We will deduct the recruitment fee from your first month's salary.",
    "Your training cost of AED 3000 will be recovered from your wages over six months.",
    "The visa cost is deducted from your first salary.",
    "Ticket and medical expenses will be adjusted against your first salary.",
  ])("fires RF-001: %s", (text) => {
    expect(rf001(text)).toEqual({ score: 60, counted: ["RF-001"], info: [] });
  });

  it.each([
    "Tax and pension are deducted from your salary. Medical insurance is provided by the company.",
    "Income tax, pension contribution, medical insurance premium and any loan instalment are deducted from your monthly salary.",
    "Loan repayments are deducted from your salary in equal instalments.",
    "Nothing will be deducted from your first salary for visa or ticket costs.",
    "No amount will be deducted from your salary for visa costs.",
    "We do not deduct visa or medical costs from your salary.",
    "The company pays visa and medical costs; salary is paid on the last working day.",
    "Salary is paid on the last working day of each month.",
  ])("does not fire: %s", (text) => {
    expect(rf001(text)).toEqual({ score: 0, counted: [], info: [] });
  });
});
