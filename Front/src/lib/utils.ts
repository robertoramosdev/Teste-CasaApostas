import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const maskPhoneList = (value: string) => {
  const parts = value.split(",");
  
  const maskedParts = parts.map((part, index) => {
    let digits = part.replace(/\D/g, "");
    
    digits = digits.slice(0, 11);

    if (digits.length <= 10) {
      return digits.replace(/(\{2})(\{4})(\{4})/, "($1) $2-$3");
    }
    return digits.replace(/(\{2})(\{5})(\{4})/, "($1) $2-$3");
  });

  return value.endsWith(",") ? maskedParts.join(", ") + ", " : maskedParts.join(", ");
};