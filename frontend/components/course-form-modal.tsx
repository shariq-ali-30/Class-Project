"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Info, LoaderCircle, UploadCloud, X } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import { uploadCourseImage } from "@/lib/cloudinary";
import { courseNameError, descriptionError, focusFirstInvalid } from "@/lib/validation";
import { useAuth } from "@/context/auth-context";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import type { Course } from "@/types";

type Props = {
  open: boolean;
  course?: Course | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

export function CourseFormModal({ open, course, onClose, onSaved }: Props) {
  const { token } = useAuth();
  useBodyScrollLock(open);
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCourseName(course?.courseName || "");
    setDescription(course?.description || "");
    setImageUrl(course?.imageUrl || "");
    setPreviewUrl(course?.imageUrl || "");
    setErrors({});
    setNotice("");
    setUploading(false);
    setSaving(false);
  }, [open, course]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const selectImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrors((current) => ({ ...current, image: "Choose a JPG, PNG or WEBP image." }));
      focusFirstInvalid();
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({ ...current, image: "Image size must be 5 MB or smaller." }));
      focusFirstInvalid();
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setImageUrl("");
    setErrors((current) => ({ ...current, image: "" }));
    setNotice("");
    setUploading(true);
    try {
      const uploadedUrl = await uploadCourseImage(file);
      setImageUrl(uploadedUrl);
      setPreviewUrl(uploadedUrl);
    } catch (error) {
      setErrors((current) => ({
        ...current,
        image: error instanceof Error ? error.message : "Image upload failed.",
      }));
      focusFirstInvalid();
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = {
      courseName: courseNameError(courseName),
      description: descriptionError(description),
      image: imageUrl ? "" : "Please upload a course image.",
    };
    const valid = !Object.values(nextErrors).some(Boolean);
    setErrors(nextErrors);
    setNotice("");
    if (!valid) {
      focusFirstInvalid();
      return;
    }
    if (!token) {
      setNotice("Your session has expired. Please sign in again.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest(course ? "/courses/" + course._id : "/courses", {
        method: course ? "PUT" : "POST",
        token,
        body: {
          courseName: courseName.trim(),
          description: description.trim(),
          imageUrl,
        },
      });
      await onSaved();
      onClose();
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Unable to save this course. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving && !uploading) onClose(); }}>
      <section className="course-modal" role="dialog" aria-modal="true" aria-labelledby="course-modal-title">
        <div className="modal-header">
          <div>
            <span className="eyebrow">{course ? "COURSE DETAILS" : "GROW THE LIBRARY"}</span>
            <h2 id="course-modal-title">{course ? "Edit course" : "Create a course"}</h2>
            <p>{course ? "Update the information students see in the course catalogue." : "Add a new learning opportunity to CourseSpace."}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} disabled={saving || uploading} aria-label="Close course form"><X size={18} /></button>
        </div>
        <form className="course-form" onSubmit={submit} noValidate>
          {notice ? <div className="form-notice error" role="alert"><Info size={15} /><span>{notice}</span></div> : null}
          <div className="form-field">
            <label htmlFor="course-name">Course name</label>
            <input
              id="course-name"
              className={errors.courseName ? "field-input has-error" : "field-input"}
              value={courseName}
              onChange={(event) => setCourseName(event.target.value)}
              onBlur={() => setErrors((current) => ({ ...current, courseName: courseNameError(courseName) }))}
              placeholder="e.g. Modern Web Development"
              maxLength={100}
              aria-invalid={Boolean(errors.courseName)}
            />
            {errors.courseName ? <span className="field-error"><Info size={12} aria-hidden="true" /> {errors.courseName}</span> : null}
          </div>
          <div className="form-field">
            <div className="label-row"><label htmlFor="course-description">Description</label><span>{description.length}/1000</span></div>
            <textarea
              id="course-description"
              className={errors.description ? "field-input field-textarea has-error" : "field-input field-textarea"}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              onBlur={() => setErrors((current) => ({ ...current, description: descriptionError(description) }))}
              placeholder="What will learners understand or be able to do after this course?"
              maxLength={1000}
              rows={4}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? <span className="field-error"><Info size={12} aria-hidden="true" /> {errors.description}</span> : null}
          </div>
          <div className="form-field">
            <label>Course cover image</label>
            <div className={errors.image ? "image-upload-box has-error" : "image-upload-box"}>
              {previewUrl ? (
                <div className="image-preview">
                  <img src={previewUrl} alt="Course cover preview" />
                  <div className="image-preview-caption">
                    <strong>{uploading ? "Uploading image..." : imageUrl ? "Image ready" : "Preview only"}</strong>
                    <span>{uploading ? "Sending securely to Cloudinary" : "This is how the cover will appear."}</span>
                  </div>
                  {uploading ? <LoaderCircle className="upload-spinner-icon" size={19} /> : null}
                </div>
              ) : (
                <div className="upload-empty">
                  <span className="upload-icon"><ImagePlus size={21} /></span>
                  <strong>Choose a course cover</strong>
                  <span>JPG, PNG or WEBP · up to 5 MB</span>
                </div>
              )}
              <label className="upload-button" tabIndex={-1} aria-invalid={Boolean(errors.image)}>
                <UploadCloud size={15} /> {previewUrl ? "Choose another image" : "Select image"}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} />
              </label>
            </div>
            {errors.image ? <span className="field-error"><Info size={12} aria-hidden="true" /> {errors.image}</span> : <span className="field-hint">Your image is uploaded directly to Cloudinary. Only its URL is saved in the course record.</span>}
          </div>
          <div className="modal-actions">
            <button className="secondary-btn" type="button" onClick={onClose} disabled={saving || uploading}>Cancel</button>
            <button className="primary-btn" type="submit" disabled={saving || uploading}>
              {uploading ? "Uploading image..." : saving ? "Saving course..." : course ? "Save changes" : "Create course"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
