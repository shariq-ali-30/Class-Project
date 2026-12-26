"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, ChevronDown, ArrowUpDown, RotateCcw, SearchX, ArrowDown, Info, X, Sparkles, BookOpen, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { apiRequest, ApiError } from "@/lib/api";
import { CourseCard } from "@/components/course-card";
import { CourseFormModal } from "@/components/course-form-modal";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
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

  useBodyScrollLock(Boolean(deleteTarget));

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
            <span className="eyebrow hero-eyebrow"><Sparkles size={13} /> A WORLD OF KNOWLEDGE, ONE CLICK AWAY</span>
            <h1>Discover Courses.<br /><span>Build Your Future.</span></h1>
            <p className="hero-subtitle">Explore a world of knowledge and find the right course to grow your skills.</p>
            <form className="hero-search" onSubmit={submitHeroSearch} noValidate>
              <Search className="search-icon" size={20} aria-hidden="true" />
              <input value={heroQuery} onChange={(event) => setHeroQuery(event.target.value)} placeholder="Search courses by name or description..." aria-label="Search courses by name or description" />
              <button className="primary-btn" type="submit">Search</button>
            </form>
            <div className="hero-proof"><CheckCircle2 className="proof-check-icon" size={16} /> Discover at your own pace <span className="proof-dot">·</span> Learn something new every day</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="0 0 620 340" xmlns="http://www.w3.org/2000/svg" fill="none">
              <defs>
                <linearGradient id="deskGradient" x1="166" y1="205" x2="502" y2="291" gradientUnits="userSpaceOnUse"><stop stopColor="#477BBE"/><stop offset="1" stopColor="#234E91"/></linearGradient>
                <linearGradient id="screenGradient" x1="255" y1="72" x2="436" y2="223" gradientUnits="userSpaceOnUse"><stop stopColor="#FDFEFF"/><stop offset="1" stopColor="#E6EFFB"/></linearGradient>
                <linearGradient id="bookGradient" x1="85" y1="221" x2="245" y2="275" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFFFF"/><stop offset="1" stopColor="#D8E5F7"/></linearGradient>
                <filter id="softShadow" x="80" y="30" width="495" height="302" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="9"/></filter>
              </defs>
              <path d="M35 224c15-55 49-77 83-122 34-45 79-77 150-72 78 5 107 20 159-8 52-27 115-4 148 39 29 38 41 69 38 109-4 53-32 75-88 84-92 14-190 5-292 15-97 10-184-3-198-45Z" fill="#E5EFFC"/>
              <ellipse cx="318" cy="302" rx="240" ry="17" fill="#CCDDF4" opacity=".75"/>
              <ellipse cx="322" cy="282" rx="174" ry="15" fill="#274E82" opacity=".12" filter="url(#softShadow)"/>
              <g className="hero-float hero-float-left">
                <path d="m78 88 46-16 46 16-46 17-46-17Z" fill="#E6B452"/>
                <path d="M88 94v22c22 18 50 18 72 0V94l-36 14-36-14Z" fill="#D49A37"/>
                <path d="M165 89v37" stroke="#B27B25" strokeWidth="3" strokeLinecap="round"/>
                <path d="M160 126c2-5 9-5 11 0v12h-11v-12Z" fill="#E6B452"/>
                <circle cx="111" cy="55" r="4" fill="#E7B44D"/><path d="m186 51 4-10 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#E7B44D"/>
              </g>
              <g className="hero-float hero-float-right">
                <path d="M530 231c-11-43-35-74-58-100 37 5 62 31 65 65 2-36 24-65 52-77-6 39-23 70-53 94" fill="#5BB477"/>
                <path d="M539 226c-3-54-7-86-16-119" stroke="#398C59" strokeWidth="3" strokeLinecap="round"/>
                <path d="M534 174c-28-28-51-37-74-34 16 29 41 43 76 44M539 194c25-26 49-34 74-28-18 27-42 40-73 40" fill="#79C58C"/>
                <path d="M500 231h76l-8 47c-2 12-9 17-20 17h-20c-11 0-18-5-20-17l-8-47Z" fill="#FBFDFF" stroke="#CFDDF0" strokeWidth="2"/>
                <path d="M510 246h57" stroke="#DCE6F2" strokeWidth="3" strokeLinecap="round"/>
              </g>
              <g className="hero-device">
                <path d="m200 102 267-2c12 0 20 8 21 20l7 105H192l-5-105c0-10 4-18 13-18Z" fill="#183A6E"/>
                <path d="m210 111 245-1 7 101H202l-4-92c0-5 5-8 12-8Z" fill="url(#screenGradient)"/>
                <rect x="218" y="125" width="228" height="13" rx="4" fill="#DCE8F7"/>
                <circle cx="229" cy="131.5" r="2.5" fill="#7398C9"/><circle cx="239" cy="131.5" r="2.5" fill="#9BB7DC"/><circle cx="249" cy="131.5" r="2.5" fill="#BCD0EA"/>
                <rect x="219" y="148" width="82" height="53" rx="5" fill="#B7CDED"/>
                <path d="m235 184 16-19 13 13 10-10 16 19h-55Z" fill="#5F8CC3"/>
                <circle cx="276" cy="160" r="5" fill="#F4C56F"/>
                <rect x="311" y="151" width="126" height="7" rx="3.5" fill="#7398C9"/>
                <rect x="311" y="166" width="104" height="5" rx="2.5" fill="#C0D2EA"/>
                <rect x="311" y="178" width="115" height="5" rx="2.5" fill="#C0D2EA"/>
                <rect x="311" y="190" width="76" height="5" rx="2.5" fill="#C0D2EA"/>
                <path d="m175 225 337-1-33 35H207l-32-34Z" fill="url(#deskGradient)"/>
                <path d="M273 226h137l-12 11H285l-12-11Z" fill="#D9E6F7"/>
                <path d="M288 238h107" stroke="#96B4DD" strokeWidth="2" strokeLinecap="round"/>
                <path d="M302 242h80" stroke="#96B4DD" strokeWidth="2" strokeLinecap="round"/>
              </g>
              <g className="hero-float hero-float-card">
                <rect x="398" y="34" width="116" height="75" rx="10" fill="#FFFFFF" stroke="#D5E2F3" strokeWidth="2"/>
                <circle cx="417" cy="54" r="8" fill="#E7F1FC"/>
                <path d="m413 54 3 3 5-6" stroke="#3F79BB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="432" y="49" width="65" height="5" rx="2.5" fill="#6B8DBA"/>
                <rect x="412" y="72" width="86" height="6" rx="3" fill="#E7EEF8"/>
                <rect x="412" y="72" width="60" height="6" rx="3" fill="#77B88A"/>
                <text x="412" y="96" fill="#7185A2" fontSize="8" fontWeight="700" letterSpacing="1">LESSON COMPLETE</text>
              </g>
              <g className="hero-float hero-float-book">
                <path d="M72 226c25-13 47-14 78-2v58c-31-11-53-10-78 3v-59Z" fill="url(#bookGradient)" stroke="#B9CBE3" strokeWidth="2"/>
                <path d="M150 224c24-12 50-12 77 1v59c-27-13-53-13-77-1v-59Z" fill="#F9FBFF" stroke="#B9CBE3" strokeWidth="2"/>
                <path d="M150 224v58" stroke="#A9BDD9" strokeWidth="2"/>
                <path d="M88 241c16-6 31-6 49-1M88 253c16-6 31-6 49-1M166 240c17-7 33-7 49-3M166 252c17-7 33-7 49-3" stroke="#8DAAD0" strokeWidth="3" strokeLinecap="round"/>
                <path d="m126 217 11-12 12 12-12 12-11-12Z" fill="#E5B34E"/>
              </g>
              <g className="hero-float hero-float-spark">
                <path d="m130 167 5-13 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill="#F2BD55"/>
                <circle cx="468" cy="144" r="5" fill="#76B88A"/>
                <circle cx="172" cy="69" r="4" fill="#78A1D3"/>
                <path d="m484 185 4-9 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#F2BD55"/>
              </g>
              <path d="m185 257 326-1-20 25H206l-21-24Z" fill="#244D89" opacity=".8"/>
              <ellipse cx="349" cy="289" rx="119" ry="5" fill="#9DB9DD" opacity=".35"/>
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
                <button className="primary-btn add-course-btn" type="button" onClick={openCreate}><Plus size={17} /> Add a course</button>
              ) : (
                <Link className="secondary-btn" href="/signup">Become a contributor <span>→</span></Link>
              )}
              <span className="course-count">{courses.length} {courses.length === 1 ? "course" : "courses"} available</span>
            </div>
          </div>

          <div className="toolbar" role="group" aria-label="Course search and sorting">
            <label className="catalog-search">
              <Search size={17} aria-hidden="true" />
              <input value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(6); }} placeholder="Search courses..." aria-label="Search courses" />
            </label>
            <button className="toolbar-select" type="button" onClick={() => { setQuery(""); setHeroQuery(""); setVisibleCount(6); }}><BookOpen size={14} /> All Courses <ChevronDown size={14} aria-hidden="true" /></button>
            <div className="sort-controls">
              <button className={sort === "newest" ? "sort-btn active" : "sort-btn"} type="button" onClick={() => setSort("newest")} aria-pressed={sort === "newest"}><ArrowUpDown size={14} /> Newest <ChevronDown size={13} /></button>
              <button className={sort === "oldest" ? "sort-btn active" : "sort-btn"} type="button" onClick={() => setSort("oldest")} aria-pressed={sort === "oldest"}><ArrowUpDown size={14} /> Oldest <ChevronDown size={13} /></button>
            </div>
          </div>

          {notice ? <div className="inline-notice" role="status"><Info size={15} /><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></div> : null}

          {loading ? (
            <div className="catalog-grid" aria-label="Loading courses">
              {Array.from({ length: 6 }).map((_, index) => <div className="course-skeleton" key={index}><span /><div><i /><i /><i /></div></div>)}
            </div>
          ) : loadError ? (
            <div className="empty-state visible">
              <div className="empty-icon"><Info size={21} /></div>
              <h3>We couldn't load the courses</h3>
              <p>{loadError}</p>
              <button className="secondary-btn" type="button" onClick={() => void loadCourses()}><RotateCcw size={14} /> Try again</button>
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
                <SearchX size={23} aria-hidden="true" />
              </div>
              <h3>{query ? "No courses found" : "Your course library is waiting"}</h3>
              <p>{query ? "Try another search term or clear the search to see all courses." : "Be the first to add a course and share something worth learning."}</p>
              {query ? <button className="secondary-btn" type="button" onClick={() => { setQuery(""); setHeroQuery(""); }}><X size={14} /> Clear search</button> : user ? <button className="primary-btn" type="button" onClick={openCreate}><Plus size={15} /> Create the first course</button> : <Link className="primary-btn" href="/signup">Join CourseSpace</Link>}
            </div>
          )}

          {!loading && !loadError && filteredCourses.length > visibleCount ? (
            <div className="load-more-wrap"><button className="secondary-btn load-more" type="button" onClick={() => setVisibleCount((count) => count + 6)}>Load More Courses <ArrowDown size={14} /></button></div>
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
