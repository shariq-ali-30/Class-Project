import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container not-found">
      <span className="eyebrow">404 · PAGE NOT FOUND</span>
      <h1>This page took a different path.</h1>
      <p>The page you are looking for may have moved or no longer exists.</p>
      <Link className="primary-btn" href="/">Back to CourseSpace</Link>
    </section>
  );
}
