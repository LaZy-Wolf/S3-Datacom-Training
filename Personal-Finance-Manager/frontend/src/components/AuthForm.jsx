import { CircleAlert, Play } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import useForm from "../hooks/useForm.js";
import { validateSignIn, validateSignUp } from "../utils/validation.js";
import FormField from "./FormField.jsx";
import useDemoSignIn from "./landing/useDemoSignIn.js";

const FORM_SETTINGS = {
  signIn: {
    title: "Welcome back",
    subtitle: "Sign in to pick up where you left off.",
    submitLabel: "Sign in",
    pendingLabel: "Signing in…",
    passwordAutoComplete: "current-password",
    validate: validateSignIn,
    switchPrompt: "New to Kosh?",
    switchLabel: "Create an account",
    switchPath: "/register",
  },
  signUp: {
    title: "Create your account",
    subtitle: "Free, private, and ready in under a minute.",
    submitLabel: "Create account",
    pendingLabel: "Creating account…",
    passwordAutoComplete: "new-password",
    passwordHint: "At least 8 characters, with a letter and a number.",
    usernameHint: "Letters, numbers, dots and underscores.",
    validate: validateSignUp,
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchPath: "/login",
  },
};

export default function AuthForm({ mode }) {
  const settings = FORM_SETTINGS[mode];
  const { signIn, signUp } = useAuth();
  const form = useForm({ username: "", password: "" }, settings.validate);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { openDemo, isOpeningDemo } = useDemoSignIn();

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    const submitCredentials = mode === "signUp" ? signUp : signIn;
    try {
      await submitCredentials(form.values.username.trim(), form.values.password);
    } catch (error) {
      if (error.status === 409) {
        form.setServerErrors({ username: error.message });
      } else {
        form.setServerErrors(error.fieldErrors ?? {});
        setFormError(error.message);
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__heading">
        <h2 className="auth-form__title">{settings.title}</h2>
        <p className="auth-form__subtitle">{settings.subtitle}</p>
      </div>

      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      <FormField
        label="Username"
        name="username"
        value={form.values.username}
        error={form.errors.username}
        hint={settings.usernameHint}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        value={form.values.password}
        error={form.errors.password}
        hint={settings.passwordHint}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        autoComplete={settings.passwordAutoComplete}
      />

      <button
        className="button button--primary button--full auth-form__submit"
        type="submit"
        disabled={isSubmitting || isOpeningDemo}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? settings.pendingLabel : settings.submitLabel}
      </button>

      <p className="auth-form__switch">
        {settings.switchPrompt} <Link to={settings.switchPath}>{settings.switchLabel}</Link>
      </p>

      <div className="auth-form__divider" aria-hidden="true">
        <span>or</span>
      </div>

      <button
        type="button"
        className="button button--ghost button--full auth-form__demo"
        onClick={openDemo}
        disabled={isOpeningDemo || isSubmitting}
        aria-busy={isOpeningDemo}
      >
        <Play aria-hidden="true" />
        {isOpeningDemo ? "Opening the demo…" : "Explore the live demo instead"}
      </button>
    </form>
  );
}
