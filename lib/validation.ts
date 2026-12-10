export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function sanitizePhoneInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

export function isValidPhone(value: string): boolean {
  return /^\d{10}$/.test(value.trim());
}

export function sanitizePositiveDaysInput(value: string): string {
  const digitsOnly = value.replace(/\D/g, "").replace(/^0+/, "");
  if (!digitsOnly) return "";
  return Number(digitsOnly) > 90 ? "90" : digitsOnly;
}

export function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function getValidationBorderClass(
  isValid: boolean,
  defaultBorder = "border-slate-200 focus:border-blue-400"
): string {
  return isValid
    ? "border-green-600 focus:border-green-600"
    : defaultBorder;
}

/** Open the native date picker when the user clicks anywhere on the input. */
export function openDatePicker(input: HTMLInputElement | null): void {
  if (!input) return;
  try {
    input.showPicker?.();
  } catch {
    // Fallback cleanly when the browser restricts programmatic picker calls.
  }
}
