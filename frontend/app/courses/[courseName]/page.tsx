"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, GraduationCap, Sparkles } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import type { Course } from "@/types";

export default function CourseDetailPage() {
  const params = useParams<{ courseName: string }>();
  const courseName = params.courseName;
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<{ course: Course }>("/courses/name/" + encodeURIComponent(courseName))
      .then((response) => { if (active) setCourse(response.course); })
      .catch((failure) => { if (active) setError(failure instanceof ApiError ? failure.message : "We couldn't load this course."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseName]);

  if (loading) return <div className="container route-loading"><span className="spinner" /><p>Loading course details...</p></div>;
  if (error || !course) {
    return (
      <section className="container detail-error">
        <span className="eyebrow">COURSE UNAVAILABLE</span>
        <h1>We couldn't find that course.</h1>
        <p>{error || "This course may have been removed."}</p>
        <Link href="/#courses" className="primary-btn">Explore courses</Link>
      </section>
    );
  }

  return (
    <section className="container course-detail">
      <Link className="back-link" href="/#courses"><ArrowLeft size={15} /> Back to all courses</Link>
      <div className="detail-layout">
        <div className="detail-cover">
          {course.imageUrl ? <img src={course.imageUrl} alt={course.courseName + " cover"} /> : (
            <div className="detail-placeholder"><span>COURSESPACE</span><strong>{course.courseName.slice(0, 1).toUpperCase()}</strong><small>LEARN · CREATE · GROW</small></div>
          )}
        </div>
        <div className="detail-content">
          <span className="eyebrow">COURSE OVERVIEW</span>
          <h1>{course.courseName}</h1>
          <p className="detail-description">{course.description || "A new opportunity to explore, practise, and grow your skills."}</p>
          <div className="detail-facts">
            <div><span><CalendarDays size={13} /> Published</span><strong>{new Date(course.createdAt).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}</strong></div>
            <div><span><GraduationCap size={13} /> Format</span><strong>Self-paced learning</strong></div>
          </div>
          <div className="detail-note"><Sparkles size={18} /><p>Explore the course information and connect with the contributor for the next steps in your learning journey.</p></div>
          <Link className="primary-btn" href="/#courses">Discover more courses <ArrowRight size={15} /></Link>
        </div>
      </div>
    </section>
  );
}
