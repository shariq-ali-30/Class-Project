export type FieldErrors = Record<string, string>;

export const emailError = (value: string): string => {
  const email = value.trim();
  if (!email) return "Email address is required.";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return "Enter a valid email address.";
  }
  return "";
};

export const nameError = (value: string): string => {
  const name = value.trim();
  if (!name) return "Your name is required.";
  if (name.length < 2) return "Name must be at least 2 characters.";
  if (name.length > 60) return "Name cannot exceed 60 characters.";
  return "";
};

export const passwordError = (value: string): string => {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (value.length > 72) return "Password cannot exceed 72 characters.";
  return "";
};

export const otpError = (value: string): string => {
  if (!value.trim()) return "Verification code is required.";
  if (!/^\d{6}$/.test(value.trim())) return "Enter the 6-digit code.";
  return "";
};

export const courseNameError = (value: string): string => {
  const name = value.trim();
  if (!name) return "Course name is required.";
  if (name.length < 2) return "Course name must be at least 2 characters.";
  if (name.length > 100) return "Course name cannot exceed 100 characters.";
  return "";
};

export const descriptionError = (value: string): string => {
  if (value.length > 1000) return "Description cannot exceed 1000 characters.";
  return "";
};


export const focusFirstInvalid = (): void => {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() => {
    const firstInvalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (!firstInvalid) return;
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
  });
};
