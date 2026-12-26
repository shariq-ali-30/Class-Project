"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff, Info } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { apiRequest, ApiError } from "@/lib/api";
import { emailError, nameError, otpError, passwordError, focusFirstInvalid, type FieldErrors } from "@/lib/validation";

function AuthFrame({ eyebrow, title, description, children, footer }: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <section className="auth-page">
      <div className="auth-art-panel">
        <div className="auth-art-orb orb-one" />
        <div className="auth-art-orb orb-two" />
        <div className="auth-art-copy">
          <span className="auth-art-kicker">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>Small steps.<br />Big possibilities.</h1>
          <p>Make room for curiosity. Discover ideas, build new skills, and shape the future you want.</p>
          <div className="auth-art-illustration" aria-hidden="true">
            <svg viewBox="0 0 460 300" fill="none">
              <ellipse cx="230" cy="273" rx="188" ry="15" fill="#DDE9F9" />
              <rect x="109" y="72" width="242" height="160" rx="14" fill="#1C3D70" />
              <rect x="120" y="83" width="220" height="138" rx="7" fill="#EDF4FD" />
              <rect x="135" y="99" width="190" height="15" rx="4" fill="#D7E6FA" />
              <circle cx="146" cy="106.5" r="3" fill="#6B91C6" />
              <rect x="136" y="128" width="74" height="76" rx="7" fill="#B8D0F1" />
              <rect x="221" y="128" width="104" height="10" rx="4" fill="#789BCB" />
              <rect x="221" y="146" width="88" height="7" rx="3" fill="#C1D4ED" />
              <rect x="221" y="160" width="96" height="7" rx="3" fill="#C1D4ED" />
              <rect x="221" y="174" width="67" height="7" rx="3" fill="#C1D4ED" />
              <path d="M92 235H368L340 256H119L92 235Z" fill="#7897C0" />
              <path d="M185 235H275L267 247H193L185 235Z" fill="#D9E6F7" />
              <path d="M60 119L115 95L170 119L115 143L60 119Z" fill="#315FA5" />
              <path d="M75 131L115 148L155 131V151C133 171 97 171 75 151V131Z" fill="#244C89" />
              <path d="M352 119C365 87 392 73 409 70C405 97 389 117 360 133" stroke="#479C69" strokeWidth="10" strokeLinecap="round" />
              <path d="M360 133C380 111 408 108 426 115C411 137 388 146 360 142" fill="#61B77B" />
              <path d="M360 133C350 107 352 82 366 63C382 86 379 111 365 134" fill="#83C891" />
              <path d="M351 147H398L394 194C393 204 386 210 376 210H372C362 210 355 204 354 194L351 147Z" fill="#F8FBFF" />
              <path d="M150 57L165 32L180 57L165 82L150 57Z" fill="#E5B75D" />
              <circle cx="298" cy="42" r="8" fill="#E8B34F" />
              <path d="M80 196L89 177L98 196L89 215L80 196Z" fill="#8FB1DE" />
            </svg>
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card">
          <Link className="auth-back-home" href="/"><ArrowLeft size={15} /> Back to CourseSpace</Link>
          <div className="auth-heading">
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {children}
          <div className="auth-card-footer">{footer}</div>
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, value, onChange, onBlur, type = "text", placeholder, error, autoComplete, inputMode, maxLength }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  type?: "text" | "password";
  placeholder?: string;
  error?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "numeric";
  maxLength?: number;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className={isPassword ? "field-control password-control" : "field-control"}>
        <input
          id={id}
          name={id}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
          className={error ? "field-input has-error" : "field-input"}
        />
        {isPassword ? (
          <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        ) : null}
      </div>
      {error ? <span className="field-error" id={id + "-error"}><Info size={12} aria-hidden="true" /> {error}</span> : null}
    </div>
  );
}

function FormNotice({ message, tone = "error" }: { message: string; tone?: "error" | "success" }) {
  if (!message) return null;
  return <div className={"form-notice " + tone} role="status"><Info size={15} aria-hidden="true" /><span>{message}</span></div>;
}

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const next = { email: emailError(email), password: password ? "" : "Password is required." };
    const valid = !Object.values(next).some(Boolean);
    setErrors(next);
    if (!valid) focusFirstInvalid();
    return valid;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    if (!validate()) return;
    setBusy(true);
    try {
      await login(email.trim().toLowerCase(), password);
      router.push("/my-learning");
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Unable to login. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      eyebrow="WELCOME BACK"
      title="Sign in to your account"
      description="Pick up where you left off and keep your learning moving."
      footer={<>New to CourseSpace? <Link href="/signup">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <FormNotice message={notice} />
        <Field id="login-email" label="Email address" value={email} onChange={setEmail} onBlur={() => setErrors((current) => ({ ...current, email: emailError(email) }))} placeholder="you@example.com" error={errors.email} autoComplete="email" inputMode="email" />
        <Field id="login-password" label="Password" value={password} onChange={setPassword} onBlur={() => setErrors((current) => ({ ...current, password: password ? "" : "Password is required." }))} type="password" placeholder="Enter your password" error={errors.password} autoComplete="current-password" />
        <div className="form-utility-row"><span>Secure sign in</span><Link href="/forgot-password">Forgot password?</Link></div>
        <button className="primary-btn auth-submit" type="submit" disabled={busy}>{busy ? "Signing you in..." : "Continue"}</button>
      </form>
    </AuthFrame>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const next: FieldErrors = {
      name: nameError(name),
      email: emailError(email),
      password: passwordError(password),
      confirmPassword: confirmPassword ? (confirmPassword === password ? "" : "Passwords do not match.") : "Please confirm your password.",
    };
    const valid = !Object.values(next).some(Boolean);
    setErrors(next);
    if (!valid) focusFirstInvalid();
    return valid;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    if (!validate()) return;
    setBusy(true);
    try {
      await apiRequest<{ message?: string }>("/auth/signup", {
        method: "POST",
        body: { name: name.trim(), email: email.trim().toLowerCase(), password },
      });
      router.push("/verify-email?email=" + encodeURIComponent(email.trim().toLowerCase()));
      router.refresh();
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Unable to create your account right now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      eyebrow="START SOMETHING NEW"
      title="Create your account"
      description="A few details are all it takes to start exploring."
      footer={<>Already have an account? <Link href="/login">Sign in</Link></>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <FormNotice message={notice} />
        <Field id="signup-name" label="Full name" value={name} onChange={setName} onBlur={() => setErrors((current) => ({ ...current, name: nameError(name) }))} placeholder="Your full name" error={errors.name} autoComplete="name" />
        <Field id="signup-email" label="Email address" value={email} onChange={setEmail} onBlur={() => setErrors((current) => ({ ...current, email: emailError(email) }))} placeholder="you@example.com" error={errors.email} autoComplete="email" inputMode="email" />
        <Field id="signup-password" label="Password" value={password} onChange={setPassword} onBlur={() => setErrors((current) => ({ ...current, password: passwordError(password) }))} type="password" placeholder="At least 8 characters" error={errors.password} autoComplete="new-password" />
        <Field id="signup-confirm-password" label="Confirm password" value={confirmPassword} onChange={setConfirmPassword} onBlur={() => setErrors((current) => ({ ...current, confirmPassword: confirmPassword === password && confirmPassword ? "" : "Passwords do not match." }))} type="password" placeholder="Enter your password again" error={errors.confirmPassword} autoComplete="new-password" />
        <p className="form-helper">By creating an account, you agree to use CourseSpace respectfully and securely.</p>
        <button className="primary-btn auth-submit" type="submit" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
      </form>
    </AuthFrame>
  );
}

export function VerifyEmailForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailFieldError, setEmailFieldError] = useState("");
  const [otpFieldError, setOtpFieldError] = useState("");
  const [notice, setNotice] = useState("");
  const [tone, setTone] = useState<"error" | "success">("error");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const queryEmail = new URLSearchParams(window.location.search).get("email");
    if (queryEmail) setEmail(queryEmail);
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const eError = emailError(email);
    const oError = otpError(otp);
    setEmailFieldError(eError);
    setOtpFieldError(oError);
    setNotice("");
    if (eError || oError) {
      focusFirstInvalid();
      return;
    }
    setBusy(true);
    try {
      const response = await apiRequest<{ message?: string }>("/auth/verify-email", {
        method: "POST",
        body: { email: email.trim().toLowerCase(), otp: otp.trim() },
      });
      setTone("success");
      setNotice(response.message || "Your email has been verified. You can sign in now.");
      window.setTimeout(() => router.push("/login?verified=1"), 900);
    } catch (error) {
      setTone("error");
      setNotice(error instanceof ApiError ? error.message : "Verification could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    const eError = emailError(email);
    setEmailFieldError(eError);
    setNotice("");
    if (eError) return;
    setResending(true);
    try {
      const response = await apiRequest<{ message?: string }>("/auth/resend-otp", {
        method: "POST",
        body: { email: email.trim().toLowerCase() },
      });
      setTone("success");
      setNotice(response.message || "A new verification code has been sent.");
    } catch (error) {
      setTone("error");
      setNotice(error instanceof ApiError ? error.message : "Unable to resend the code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthFrame eyebrow="ONE QUICK CHECK" title="Verify your email" description="Enter the 6-digit code sent to your inbox to activate your CourseSpace account." footer={<>Already verified? <Link href="/login">Go to sign in</Link></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <FormNotice message={notice} tone={tone} />
        <Field id="verify-email" label="Email address" value={email} onChange={setEmail} onBlur={() => setEmailFieldError(emailError(email))} placeholder="you@example.com" error={emailFieldError} autoComplete="email" inputMode="email" />
        <Field id="verify-otp" label="Verification code" value={otp} onChange={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))} onBlur={() => setOtpFieldError(otpError(otp))} placeholder="000000" error={otpFieldError} autoComplete="one-time-code" inputMode="numeric" maxLength={6} />
        <button className="primary-btn auth-submit" type="submit" disabled={busy}>{busy ? "Verifying..." : "Verify email"}</button>
        <button className="text-action resend-action" type="button" onClick={resend} disabled={resending}>{resending ? "Sending a new code..." : "Resend verification code"}</button>
      </form>
    </AuthFrame>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = emailError(email);
    setError(validation);
    setNotice("");
    if (validation) {
      focusFirstInvalid();
      return;
    }
    setBusy(true);
    try {
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { email: email.trim().toLowerCase() },
      });
      router.push("/reset-password?email=" + encodeURIComponent(email.trim().toLowerCase()));
    } catch (failure) {
      setNotice(failure instanceof ApiError ? failure.message : "Unable to process your request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame eyebrow="ACCOUNT RECOVERY" title="Forgot your password?" description="Enter your account email. We will send a reset code if the account is eligible." footer={<>Remembered your password? <Link href="/login">Back to sign in</Link></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <FormNotice message={notice} />
        <Field id="forgot-email" label="Email address" value={email} onChange={setEmail} onBlur={() => setError(emailError(email))} placeholder="you@example.com" error={error} autoComplete="email" inputMode="email" />
        <button className="primary-btn auth-submit" type="submit" disabled={busy}>{busy ? "Sending reset code..." : "Send reset code"}</button>
      </form>
    </AuthFrame>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const queryEmail = new URLSearchParams(window.location.search).get("email");
    if (queryEmail) setEmail(queryEmail);
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: FieldErrors = {
      email: emailError(email),
      otp: otpError(otp),
      password: passwordError(password),
      confirmPassword: confirmPassword === password && confirmPassword ? "" : "Passwords do not match.",
    };
    const valid = !Object.values(next).some(Boolean);
    setErrors(next);
    setNotice("");
    if (!valid) {
      focusFirstInvalid();
      return;
    }
    setBusy(true);
    try {
      const response = await apiRequest<{ message?: string }>("/auth/reset-password", {
        method: "POST",
        body: { email: email.trim().toLowerCase(), otp: otp.trim(), newPassword: password },
      });
      setNotice(response.message || "Password reset successfully.");
      window.setTimeout(() => router.push("/login"), 1000);
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Password reset failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame eyebrow="SET A NEW PASSWORD" title="Reset your password" description="Use the reset code from your email and choose a new password for your account." footer={<>Need another reset code? <Link href="/forgot-password">Request a new one</Link></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <FormNotice message={notice} />
        <Field id="reset-email" label="Email address" value={email} onChange={setEmail} onBlur={() => setErrors((current) => ({ ...current, email: emailError(email) }))} placeholder="you@example.com" error={errors.email} autoComplete="email" inputMode="email" />
        <Field id="reset-otp" label="Reset code" value={otp} onChange={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))} onBlur={() => setErrors((current) => ({ ...current, otp: otpError(otp) }))} placeholder="000000" error={errors.otp} autoComplete="one-time-code" inputMode="numeric" maxLength={6} />
        <Field id="reset-password" label="New password" value={password} onChange={setPassword} onBlur={() => setErrors((current) => ({ ...current, password: passwordError(password) }))} type="password" placeholder="At least 8 characters" error={errors.password} autoComplete="new-password" />
        <Field id="reset-confirm-password" label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} onBlur={() => setErrors((current) => ({ ...current, confirmPassword: confirmPassword === password && confirmPassword ? "" : "Passwords do not match." }))} type="password" placeholder="Enter it once more" error={errors.confirmPassword} autoComplete="new-password" />
        <button className="primary-btn auth-submit" type="submit" disabled={busy}>{busy ? "Updating password..." : "Reset password"}</button>
      </form>
    </AuthFrame>
  );
}
