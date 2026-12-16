export const interests = ["Corporate office", "Office with balcony", "Retail space"];
export const roles = ["Business owner", "Investor", "Broker"];

export function normalisePhone(value: string, dial: string) {
  const digits = value.replace(/[\s().-]/g, "");
  const phone = digits.startsWith("+") ? digits
    : digits.startsWith("00") ? "+" + digits.slice(2)
    : dial + digits.replace(/^0+/, "");
  return /^\+[1-9]\d{6,14}$/.test(phone) ? phone : null;
}
