"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { apiRequest, ApiError } from "@/lib/api";
import { passwordError } from "@/lib/validation";
import type { Course } from "@/types";

export default function MyLearningPage() {
  const router = useRouter();
  const { user, token, isLoading, logout } = useAuth();
  const [courseCount, setCourseCount] = useState<number | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [tone, setTone] = useState<"success" | "error">("success");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login?next=/my-learning");
  }, [isLoading, user, router]);

  useEffect(() => {
    let active = true;
    apiRequest<{ courses: Course[] }>("/courses")
      .then((response) => { if (active) setCourseCount(response.courses.length); })
      .catch(() => { if (active) setCourseCount(null); });
    return () => { active = false; };
  }, []);

  if (isLoading || !user) {
    return <div className="container route-loading"><span className="spinner" /><p>Opening your learning space...</p></div>;
  }

  const submitPasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = {
      currentPassword: currentPassword ? "" : "Enter your current password.",
      newPassword: passwordError(newPassword),
      confirmPassword: confirmPassword === newPassword && confirmPassword ? "" : "Passwords do not match.",
    };
    setErrors(next);
    setNotice("");
    if (Object.values(next).some(Boolean)) return;
    if (!token) {
      setNotice("Your session has expired. Please sign in again.");
      setTone("error");
      return;
    }
    setBusy(true);
    try {
      const response = await apiRequest<{ message?: string }>("/auth/change-password", {
        method: "PATCH",
        token,
        body: { currentPassword, newPassword },
      });
      setTone("success");
      setNotice(response.message || "Password changed. Please sign in again.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      window.setTimeout(() => {
        void logout().catch(() => undefined);
        router.push("/login");
      }, 900);
    } catch (error) {
      setTone("error");
      setNotice(error instanceof ApiError ? error.message : "Unable to change your password.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await logout().catch(() => undefined);
    router.push("/");
  };

  return (
    <section className="container dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR COURSPACE ACCOUNT</span>
          <h1>Welcome back, {user.name.split(" ")[0]}.</h1>
          <p>Your next idea, skill, or opportunity could be one course away.</p>
        </div>
        <Link className="primary-btn" href="/#courses">Explore courses <span>→</span></Link>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-card profile-card">
          <div className="dashboard-card-heading"><div><span className="eyebrow">ACCOUNT OVERVIEW</span><h2>Your profile</h2></div><span className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
          <div className="profile-details">
            <div><span>Full name</span><strong>{user.name}</strong></div>
            <div><span>Email address</span><strong>{user.email}</strong></div>
            <div><span>Email status</span><strong className={user.isEmailVerified ? "verified-status" : "pending-status"}>{user.isEmailVerified ? "✓ Verified" : "Verification pending"}</strong></div>
            <div><span>Member since</span><strong>{user.createdAt ? new Date(user.createdAt).toLocaleDateString("en", { month: "short", year: "numeric" }) : "CourseSpace member"}</strong></div>
          </div>
        </section>

        <section className="dashboard-card stats-card">
          <span className="eyebrow">THE COURSE LIBRARY</span>
          <div className="stat-number">{courseCount === null ? "—" : courseCount}</div>
          <h2>Courses to explore</h2>
          <p>Browse the shared catalogue and find a topic that sparks your curiosity.</p>
          <Link className="text-link" href="/#courses">Browse the catalogue →</Link>
        </section>

        <section className="dashboard-card security-card">
          <div className="dashboard-card-heading"><div><span className="eyebrow">KEEP YOUR ACCOUNT SAFE</span><h2>Change password</h2></div><span className="security-symbol">⌑</span></div>
          <p className="card-intro">Use a unique password that you do not use on other websites. You will be asked to sign in again after changing it.</p>
          <form className="password-change-form" onSubmit={submitPasswordChange} noValidate>
            {notice ? <div className={"form-notice " + tone} role="status">{notice}</div> : null}
            <div className="form-field"><label htmlFor="current-password">Current password</label><input id="current-password" className={errors.currentPassword ? "field-input has-error" : "field-input"} type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} aria-invalid={Boolean(errors.currentPassword)} autoComplete="current-password" />{errors.currentPassword ? <span className="field-error">{errors.currentPassword}</span> : null}</div>
            <div className="form-field"><label htmlFor="new-password">New password</label><input id="new-password" className={errors.newPassword ? "field-input has-error" : "field-input"} type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} aria-invalid={Boolean(errors.newPassword)} autoComplete="new-password" />{errors.newPassword ? <span className="field-error">{errors.newPassword}</span> : null}</div>
            <div className="form-field"><label htmlFor="confirm-new-password">Confirm new password</label><input id="confirm-new-password" className={errors.confirmPassword ? "field-input has-error" : "field-input"} type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} autoComplete="new-password" />{errors.confirmPassword ? <span className="field-error">{errors.confirmPassword}</span> : null}</div>
            <button className="primary-btn" type="submit" disabled={busy}>{busy ? "Updating password..." : "Update password"}</button>
          </form>
        </section>

        <section className="dashboard-card signout-card">
          <div><span className="eyebrow">ALL DONE FOR NOW?</span><h2>Take a break</h2><p>Your account and learning progress will be here when you return.</p></div>
          <button className="secondary-btn" type="button" onClick={signOut}>Sign out</button>
        </section>
      </div>
      <p className="dashboard-footnote">CourseSpace currently provides a shared course catalogue. Personal enrolments and course progress are not part of the connected backend yet.</p>
    </section>
  );
}
