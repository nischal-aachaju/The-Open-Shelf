import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validator";

const initialDetails = {
  accountType: "reader",
  name: "",
  libraryName: "",
  registrationNumber: "",
  address: "",
  contactPerson: "",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
  agreedToTerms: false,
};

export default function Register() {
  const { register } = useAuth();
  const [details, setDetails] = useState(initialDetails);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAccountType, setSubmittedAccountType] = useState("");
  const isLibrary = details.accountType === "library";

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    setDetails((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateRegister(details);
    setErrors(validationErrors);
    setSubmitError("");

    if (Object.keys(validationErrors).length > 0) return;

    const payload = isLibrary
      ? {
          accountType: "library",
          libraryName: details.libraryName.trim(),
          registrationNumber: details.registrationNumber.trim(),
          address: details.address.trim(),
          contactPerson: details.contactPerson.trim(),
          phone: details.phone.trim(),
          email: details.email.trim(),
          password: details.password,
          confirmPassword: details.confirmPassword,
          agreedToTerms: true,
        }
      : {
          accountType: "reader",
          name: details.name.trim(),
          email: details.email.trim(),
          password: details.password,
          confirmPassword: details.confirmPassword,
          agreedToTerms: true,
        };

    setIsSubmitting(true);
    try {
      await register(payload);
      setSubmittedAccountType(details.accountType);
    } catch (error) {
      setSubmitError(error.message || "Unable to register. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedAccountType) {
    const isLibraryRegistration = submittedAccountType === "library";
    return (
      <AuthCard
        title={isLibraryRegistration ? "Application submitted" : "Registration successful"}
        subtitle={
          isLibraryRegistration
            ? "Your library account is awaiting approval. You can log in once it has been approved."
            : "Your reader account has been created. You can now log in."
        }
        footer={
          <Link className="font-semibold text-brand-700 hover:underline" to="/login">
            Go to login
          </Link>
        }
      >
        <p className="text-sm text-slate-600" role="status">
          {isLibraryRegistration
            ? "Your library application is pending review."
            : "Welcome to The Open Shelf."}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create an account"
      subtitle="Join The Open Shelf as a reader or library."
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-brand-700 hover:underline" to="/login">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">Account type</legend>
          <div className="flex gap-5">
            {[
              ["reader", "Reader"],
              ["library", "Library"],
            ].map(([value, label]) => (
              <label className="flex items-center gap-2 text-sm text-slate-700" key={value}>
                <input
                  type="radio"
                  name="accountType"
                  value={value}
                  checked={details.accountType === value}
                  onChange={handleChange}
                  className="h-4 w-4 accent-brand-600"
                />
                {label}
              </label>
            ))}
          </div>
          {errors.accountType && (
            <p className="text-sm text-red-600">{errors.accountType}</p>
          )}
        </fieldset>

        {isLibrary ? (
          <>
            <Input
              id="libraryName"
              name="libraryName"
              label="Library name"
              autoComplete="organization"
              value={details.libraryName}
              onChange={handleChange}
              error={errors.libraryName}
              required
            />
            <Input
              id="registrationNumber"
              name="registrationNumber"
              label="Registration number"
              value={details.registrationNumber}
              onChange={handleChange}
              error={errors.registrationNumber}
              required
            />
            <Input
              id="address"
              name="address"
              label="Address"
              autoComplete="street-address"
              value={details.address}
              onChange={handleChange}
              error={errors.address}
              required
            />
            <Input
              id="contactPerson"
              name="contactPerson"
              label="Contact person"
              autoComplete="name"
              value={details.contactPerson}
              onChange={handleChange}
              error={errors.contactPerson}
              required
            />
            <Input
              id="phone"
              name="phone"
              type="tel"
              label="Phone"
              autoComplete="tel"
              value={details.phone}
              onChange={handleChange}
              error={errors.phone}
              required
            />
          </>
        ) : (
          <Input
            id="name"
            name="name"
            label="Name"
            autoComplete="name"
            value={details.name}
            onChange={handleChange}
            error={errors.name}
            required
          />
        )}

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          value={details.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          value={details.password}
          onChange={handleChange}
          error={errors.password}
          required
        />
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          value={details.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          required
        />

        <div>
          <label className="flex items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="agreedToTerms"
              checked={details.agreedToTerms}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 accent-brand-600"
              required
            />
            <span>I accept the terms and conditions.</span>
          </label>
          {errors.agreedToTerms && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.agreedToTerms}
            </p>
          )}
        </div>

        {submitError && (
          <p className="text-sm text-red-600" role="alert">
            {submitError}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting
            ? "Creating account…"
            : isLibrary
              ? "Submit library application"
              : "Create reader account"}
        </Button>
      </form>
    </AuthCard>
  );
}
