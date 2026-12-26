"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { apiRequest, ApiError } from "@/lib/api";
import { CourseCard } from "@/components/course-card";
import { CourseFormModal } from "@/components/course-form-modal";
import type { Course } from "@/types";

export function HomeExperience() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [heroQuery, setHeroQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [visibleCount, setVisibleCount] = useState(6);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await apiRequest<{ courses: Course[] }>("/courses");
      setCourses(response.courses || []);
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : "We could not load the course catalogue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadCourses(); }, [loadCourses]);

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...courses]
      .filter((course) =>
        course.courseName.toLowerCase().includes(normalized) ||
        (course.description || "").toLowerCase().includes(normalized)
      )
      .sort((a, b) => sort === "newest"
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [courses, query, sort]);

  const visibleCourses = filteredCourses.slice(0, visibleCount);

  const submitHeroSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(heroQuery);
    setVisibleCount(6);
    document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" });
  };

  const openCreate = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setEditingCourse(null);
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setModalOpen(true);
  };

  const saveComplete = async () => {
    await loadCourses();
    setNotice(editingCourse ? "Course details updated." : "Your new course is now live.");
  };

  const removeCourse = async () => {
    if (!deleteTarget || !token) return;
    setDeleting(true);
    setNotice("");
    try {
      await apiRequest("/courses/" + deleteTarget._id, { method: "DELETE", token });
      setCourses((current) => current.filter((course) => course._id !== deleteTarget._id));
      setNotice("Course deleted successfully.");
      setDeleteTarget(null);
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Unable to delete this course.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">A WORLD OF KNOWLEDGE, ONE CLICK AWAY</span>
            <h1>Discover Courses.<br /><span>Build Your Future.</span></h1>
            <p className="hero-subtitle">Explore a world of knowledge and find the right course to grow your skills.</p>
            <form className="hero-search" onSubmit={submitHeroSearch} noValidate>
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.1" stroke="currentColor" strokeWidth="2.1" /><path d="m16.1 16.1 5 5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /></svg>
              <input value={heroQuery} onChange={(event) => setHeroQuery(event.target.value)} placeholder="Search courses by name or description..." aria-label="Search courses by name or description" />
              <button className="primary-btn" type="submit">Search</button>
            </form>
            <div className="hero-proof"><span className="proof-check">✓</span> Discover at your own pace <span className="proof-dot">·</span> Learn something new every day</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="0 0 620 300" xmlns="http://www.w3.org/2000/svg">
              <path d="M28 205c12-42 43-58 69-90 31-39 51-72 112-77 76-7 106 2 156-17 47-18 105-7 145 24 34 26 52 48 80 85 30 39 25 79-11 97-58 30-173 18-258 22-94 4-182 8-247-5-36-8-59-15-46-39Z" fill="#EAF2FD" />
              <ellipse cx="324" cy="263" rx="262" ry="17" fill="#E1EDFC" />
              <path d="M526 220c-6-49-30-82-56-111 37 4 66 36 67 76 2-42 27-72 58-85-7 45-26 77-56 109" fill="#4EAA68" />
              <path d="M536 216c-2-61-4-94-14-137" fill="none" stroke="#368B55" strokeWidth="3" strokeLinecap="round" />
              <path d="M532 161c-31-30-58-38-81-34 18 31 45 45 82 45M536 183c28-27 55-35 82-28-21 29-47 42-81 41" fill="#61B879" />
              <path d="M494 220h79l-8 52c-2 12-8 17-19 17h-27c-11 0-17-5-19-17l-6-52Z" fill="#F8FBFF" />
              <path d="m140 129 7-63 10 1 3 62M159 130l19-76 10 3-10 75M178 131l31-62 9 5-22 62" fill="#E8B052" stroke="#E8B052" strokeWidth="3" />
              <path d="M128 128h78l-7 115c-1 12-7 18-18 18h-31c-12 0-18-6-19-18l-3-115Z" fill="#FFF" />
              <ellipse cx="167" cy="128" rx="39" ry="7" fill="#E8EEF7" />
              <path d="m247 147 196-2c11 0 17 5 19 15l4 20-213 6-7-39Z" fill="#2D68B0" />
              <path d="M250 181h214l-2 24c-1 9-7 13-17 13H255c-11 0-15-4-16-15l11-22Z" fill="#FFF" />
              <path d="m239 213 231-2-2 28c-1 9-8 14-18 14H248c-10 0-14-4-15-15l6-25Z" fill="#2F65A9" />
              <path d="m220 242 258-1-3 29c-1 10-7 15-18 15H237c-12 0-17-5-18-16l1-27Z" fill="#2D64AA" />
              <path d="m212 84 119-37 119 38-120 39-118-40Z" fill="#315B99" />
              <path d="m239 102 91 30 92-30-3 36c-1 21-39 34-89 34-49 0-87-13-89-34l-2-36Z" fill="#173B70" />
              <path d="M403 83v70" stroke="#EAB341" strokeWidth="4" strokeLinecap="round" />
              <path d="M396 151c4-7 11-7 15 0l-2 15c-4 7-8 7-12 0l-1-15Z" fill="#F2BD4E" />
              <ellipse cx="351" cy="288" rx="128" ry="5" fill="#D4E3F6" />
            </svg>
          </div>
        </div>
      </section>

      <section className="catalog" id="courses">
        <div className="container">
          <div className="catalog-heading-row">
            <div>
              <span className="eyebrow">FIND YOUR NEXT SKILL</span>
              <h2 className="section-heading">Explore Our Courses</h2>
              <p className="section-subtitle">Find the knowledge you need to move forward.</p>
            </div>
            <div className="catalog-heading-action">
              {user ? (
                <button className="primary-btn add-course-btn" type="button" onClick={openCreate}><span>＋</span> Add a course</button>
              ) : (
                <Link className="secondary-btn" href="/signup">Become a contributor <span>→</span></Link>
              )}
              <span className="course-count">{courses.length} {courses.length === 1 ? "course" : "courses"} available</span>
            </div>
          </div>

          <div className="toolbar" role="group" aria-label="Course search and sorting">
            <label className="catalog-search">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.1" stroke="currentColor" strokeWidth="2" /><path d="m16.1 16.1 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              <input value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(6); }} placeholder="Search courses..." aria-label="Search courses" />
            </label>
            <button className="toolbar-select" type="button" onClick={() => { setQuery(""); setHeroQuery(""); setVisibleCount(6); }}>All Courses <span aria-hidden="true">⌄</span></button>
            <div className="sort-controls">
              <button className={sort === "newest" ? "sort-btn active" : "sort-btn"} type="button" onClick={() => setSort("newest")} aria-pressed={sort === "newest"}>Newest First <span>⌄</span></button>
              <button className={sort === "oldest" ? "sort-btn active" : "sort-btn"} type="button" onClick={() => setSort("oldest")} aria-pressed={sort === "oldest"}>Oldest First <span>⌄</span></button>
            </div>
          </div>

          {notice ? <div className="inline-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div> : null}

          {loading ? (
            <div className="catalog-grid" aria-label="Loading courses">
              {Array.from({ length: 6 }).map((_, index) => <div className="course-skeleton" key={index}><span /><div><i /><i /><i /></div></div>)}
            </div>
          ) : loadError ? (
            <div className="empty-state visible">
              <div className="empty-icon">!</div>
              <h3>We couldn't load the courses</h3>
              <p>{loadError}</p>
              <button className="secondary-btn" type="button" onClick={() => void loadCourses()}>Try again</button>
            </div>
          ) : visibleCourses.length ? (
            <div className="catalog-grid" aria-live="polite">
              {visibleCourses.map((course) => (
                <CourseCard key={course._id} course={course} canManage={Boolean(user)} onEdit={openEdit} onDelete={setDeleteTarget} />
              ))}
            </div>
          ) : (
            <div className="empty-state visible">
              <div className="empty-icon">
                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4.7 4.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </div>
              <h3>{query ? "No courses found" : "Your course library is waiting"}</h3>
              <p>{query ? "Try another search term or clear the search to see all courses." : "Be the first to add a course and share something worth learning."}</p>
              {query ? <button className="secondary-btn" type="button" onClick={() => setQuery("")}>Clear search</button> : user ? <button className="primary-btn" type="button" onClick={openCreate}>Create the first course</button> : <Link className="primary-btn" href="/signup">Join CourseSpace</Link>}
            </div>
          )}

          {!loading && !loadError && filteredCourses.length > visibleCount ? (
            <div className="load-more-wrap"><button className="secondary-btn load-more" type="button" onClick={() => setVisibleCount((count) => count + 6)}>Load More Courses <span>↓</span></button></div>
          ) : null}
        </div>
      </section>

      <CourseFormModal open={modalOpen} course={editingCourse} onClose={() => setModalOpen(false)} onSaved={saveComplete} />

      {deleteTarget ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null); }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <span className="confirm-icon">!</span>
            <h2 id="delete-title">Delete this course?</h2>
            <p><strong>{deleteTarget.courseName}</strong> will be removed from the public course catalogue. This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="secondary-btn" type="button" onClick={() => setDeleteTarget(null)} disabled={deleting}>Keep course</button>
              <button className="danger-btn" type="button" onClick={removeCourse} disabled={deleting}>{deleting ? "Deleting..." : "Delete course"}</button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
