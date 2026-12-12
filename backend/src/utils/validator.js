const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/;

export function validateRegister(body) {
  const b = body ?? {};
  if (!["reader", "library"].includes(b.accountType)) return "Choose an account type";

  const isLibrary = b.accountType === "library";
  const required = isLibrary
    ? ["libraryName", "registrationNumber", "address", "contactPerson", "phone", "email", "password", "confirmPassword"]
    : ["name", "email", "password", "confirmPassword"];

  for (const field of required) {
    if (typeof b[field] !== "string" || !b[field].trim()) return `${field} is required`;
  }

  if (isLibrary) {
    if (b.libraryName.trim().length < 2) return "Library name must be at least 2 characters";
    if (b.contactPerson.trim().length < 2) return "Contact person must be at least 2 characters";
    if (b.address.trim().length < 5) return "Enter the library address";
    if (!PHONE_REGEX.test(b.phone.trim())) return "Phone number is not valid";
  } else if (b.name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }

  if (!EMAIL_REGEX.test(b.email.trim())) return "Email is not valid";
  if (b.password.length < 8) return "Password must be at least 8 characters";
  if (b.password.length > 72) return "Password must be at most 72 characters";
  if (!/\d/.test(b.password)) return "Password must include at least one number";
  if (b.password !== b.confirmPassword) return "Passwords do not match";
  if (b.agreedToTerms !== true) return "You must accept the terms to continue";
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}