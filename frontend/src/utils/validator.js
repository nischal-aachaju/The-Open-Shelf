const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister(details = {}) {
  const {
    accountType,
    name = "",
    libraryName = "",
    registrationNumber = "",
    address = "",
    contactPerson = "",
    phone = "",
    email = "",
    password = "",
    confirmPassword = "",
    agreedToTerms = false,
  } = details;
  const errors = {};

  if (!["reader", "library"].includes(accountType)) {
    errors.accountType = "Choose an account type";
  }
  if (accountType === "reader" && name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (accountType === "library") {
    if (libraryName.trim().length < 2) {
      errors.libraryName = "Library name must be at least 2 characters";
    }
    if (!registrationNumber.trim()) {
      errors.registrationNumber = "Registration number is required";
    }
    if (address.trim().length < 5) {
      errors.address = "Enter the library address";
    }
    if (contactPerson.trim().length < 2) {
      errors.contactPerson = "Contact person must be at least 2 characters";
    }
    if (!/^\+?[0-9\s-]{7,15}$/.test(phone.trim())) {
      errors.phone = "Phone number is not valid";
    }
  }

  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/\d/.test(password)) {
    errors.password = "Password must include at least one number";
  }
  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (agreedToTerms !== true) {
    errors.agreedToTerms = "You must accept the terms to continue";
  }

  return errors;
}