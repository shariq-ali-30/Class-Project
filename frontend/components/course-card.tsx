"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Pencil, Trash2 } from "lucide-react";
import type { Course } from "@/types";

type Props = {
  course: Course;
  canManage?: boolean;
  onEdit?: (course: Course) => void;
  onDelete?: (course: Course) => void;
};

const palettes = [
  "art-blue",
  "art-green",
  "art-gold",
  "art-violet",
  "art-sky",
  "art-rose",
];

export function CourseCard({ course, canManage = false, onEdit, onDelete }: Props) {
  const palette = palettes[(course.courseName.charCodeAt(0) || 0) % palettes.length];

  return (
    <article className="course-card">
      <Link className={"course-art " + (course.imageUrl ? "has-image" : palette)} href={"/courses/" + encodeURIComponent(course.courseName)} aria-label={"View " + course.courseName}>
        {course.imageUrl ? (
          <img src={course.imageUrl} alt={course.courseName + " course cover"} loading="lazy" />
        ) : (
          <svg viewBox="0 0 168 139" fill="none" aria-hidden="true">
            <circle cx="132" cy="28" r="35" fill="white" opacity=".22" />
            <circle cx="22" cy="122" r="47" fill="white" opacity=".18" />
            <rect x="33" y="25" width="102" height="76" rx="8" fill="white" opacity=".84" />
            <rect x="42" y="35" width="84" height="7" rx="3.5" fill="#315EAA" opacity=".5" />
            <rect x="42" y="51" width="45" height="40" rx="4" fill="#315EAA" opacity=".22" />
            <path d="M94 54H117M94 65H115M94 76H108" stroke="#315EAA" strokeWidth="5" strokeLinecap="round" opacity=".48" />
            <path d="M70 108H99L104 117H65L70 108Z" fill="white" opacity=".8" />
          </svg>
        )}
        <span className="art-label">COURSESPACE</span>
      </Link>
      <div className="course-info">
        <span className="course-meta">LEARN SOMETHING NEW</span>
        <h3><Link href={"/courses/" + encodeURIComponent(course.courseName)}>{course.courseName}</Link></h3>
        <p>{course.description || "A new opportunity to explore, practise, and grow your skills."}</p>
        <div className="course-card-bottom">
          <Link className="view-course" href={"/courses/" + encodeURIComponent(course.courseName)}><BookOpen size={14} /> View Course <ArrowRight size={14} /></Link>
          {canManage ? (
            <div className="course-actions">
              <button type="button" onClick={() => onEdit?.(course)} aria-label={"Edit " + course.courseName}><Pencil size={13} /> Edit</button>
              <button type="button" onClick={() => onDelete?.(course)} aria-label={"Delete " + course.courseName}><Trash2 size={13} /> Delete</button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
