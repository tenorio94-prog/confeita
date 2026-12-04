import { cleanPhone } from "./format";
import { prisma } from "./prisma";

export function normalizeBrPhoneDigits(raw: string): string {
  const digits = cleanPhone(raw);
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return digits.slice(2);
  }
  return digits;
}

export async function findCustomerByPhone(tenantId: string, rawPhone: string) {
  const target = normalizeBrPhoneDigits(rawPhone);
  if (target.length < 8) return null;

  const customers = await prisma.customer.findMany({
    where: { tenantId },
    select: {
      id: true,
      name: true,
      phone: true,
      address: true,
    },
  });

  return (
    customers.find((c) => normalizeBrPhoneDigits(c.phone) === target) || null
  );
}
