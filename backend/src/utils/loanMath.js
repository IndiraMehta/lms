export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export const calcInterest = (p, r, t) => (p * r * t) / (365 * 100);
export const calcRepayment = (p, r, t) => p + calcInterest(p, r, t);

export function calcAge(dob) {
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export function runBRE({ pan, dob, monthlySalary, employmentMode }) {
  if (!PAN_REGEX.test(String(pan || "").toUpperCase()))
    return { ok: false, reason: "PAN format invalid (5 letters, 4 digits, 1 letter)." };
  const age = calcAge(dob);
  if (age < 23 || age > 50) return { ok: false, reason: `Age must be 23–50 (you are ${age}).` };
  if (Number(monthlySalary) < 25000) return { ok: false, reason: "Monthly salary must be ≥ ₹25,000." };
  if (employmentMode === "UNEMPLOYED") return { ok: false, reason: "Unemployed applicants are not eligible." };
  return { ok: true };
}
