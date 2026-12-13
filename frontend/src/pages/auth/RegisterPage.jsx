import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  UserPlus,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";
import Input from "../../components/common/Input";
import PasswordInput from "../../components/common/PasswordInput";
import Button from "../../components/common/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
  }

  function validateForm() {
    const newErrors = {};

    if (formData.name.trim().length < 2) {
      newErrors.name =
        "Name must contain at least 2 characters";
    } else if (formData.name.trim().length > 100) {
      newErrors.name =
        "Name cannot exceed 100 characters";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email =
        "Enter a valid email address";
    }

    if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters";
    } else if (
      new TextEncoder().encode(formData.password).length > 72
    ) {
      newErrors.password =
        "Password must not exceed 72 bytes";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password";
    } else if (
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !validateForm()) {
      return;
    }

    setSubmitting(true);
    setServerError("");

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success(
        "Account created successfully. Please sign in."
      );

      navigate("/login", { replace: true });
    } catch (error) {
      setServerError(
        error.message || "Unable to create account"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary-600 text-white">
            <UserPlus size={28} />
          </div>

          <h1 className="mt-5 text-3xl font-bold">
            Create account
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Start your EventHub journey
          </p>
        </div>

        {serverError && (
          <div className="mb-5">
            <ErrorMessage message={serverError} />
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
        >
          <Input
            label="Full name"
            name="name"
            icon={User}
            placeholder="Enter your full name"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            disabled={submitting}
            required
          />

          <Input
            label="Email address"
            name="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            disabled={submitting}
            required
          />

          <PasswordInput
            label="Password"
            name="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            disabled={submitting}
            required
          />

          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            placeholder="Repeat your password"
            autoComplete="new-password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            disabled={submitting}
            required
          />

          <Button
            type="submit"
            loading={submitting}
            className="w-full py-3"
          >
            {submitting
              ? "Creating account..."
              : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-primary-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}