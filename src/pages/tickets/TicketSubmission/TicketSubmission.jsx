import { useNavigate } from "react-router-dom";
import { LuPaperclip, LuFileType, LuWeight, LuFiles } from "react-icons/lu";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import FileUpload from "@/components/ui/FileUpload";
import Button from "@/components/ui/Button";
import { useTicketSubmissionForm } from "@/hooks/useTicketSubmissionForm";
import { PRIORITY_OPTIONS } from "@/constants/ticket";
import { TICKET_TITLE_MAX_LENGTH } from "@/constants/ticket";
import {
  ACCEPT_ATTRIBUTE,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES,
  MAX_TOTAL_UPLOAD_SIZE_BYTES,
} from "@/constants/attachments";
import { formatFileSize } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import "./TicketSubmission.css";

const TITLE_MAX = TICKET_TITLE_MAX_LENGTH;

/** Readable, comma-separated list of allowed extensions. */
const ALLOWED_TYPES = ALLOWED_EXTENSIONS.map((e) => e.slice(1).toUpperCase()).join(", ");

export default function TicketSubmission() {
  const navigate = useNavigate();

  const {
    values,
    setField,
    fieldErrors,
    files,
    addFiles,
    removeFile,
    fileError,
    categories,
    isLoadingCategories,
    isSubmitting,
    handleSubmit,
  } = useTicketSubmissionForm();

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  }));
  const hasCategoryOptions = categoryOptions.length > 0;

  /* Character count helpers for the title field */
  const titleLen = values.title.length;
  const titleNearLimit = titleLen >= TITLE_MAX * 0.85;
  const titleAtLimit = titleLen >= TITLE_MAX;
  const charHintClass = [
    "ticket-submission-form__char-hint",
    titleAtLimit
      ? "ticket-submission-form__char-hint--error"
      : titleNearLimit
        ? "ticket-submission-form__char-hint--warn"
        : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="ticket-submission">
      <PageTitle
        title="Raise a Ticket"
        subtitle="Describe the issue clearly and attach anything that helps us resolve it faster."
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="ticket-submission-form" noValidate>

          {/* ── Section 1: Core details ─────────────────── */}
          <section className="ticket-submission-form__section" aria-labelledby="section-details">
            <div className="ticket-submission-form__section-header">
              <h2 className="ticket-submission-form__section-title" id="section-details">
                Details
              </h2>
              <p className="ticket-submission-form__section-hint">
                Give the ticket a clear title and describe the problem with as much context as
                possible — steps to reproduce, error messages, when it started.
              </p>
            </div>

            <Input
              id="ticket-title"
              label="Title"
              placeholder="e.g. Cannot connect to VPN since last Friday"
              value={values.title}
              onChange={(e) => setField("title", e.target.value)}
              error={fieldErrors.title}
              required
            />

            {/* Character count — only shown when approaching the limit */}
            {titleNearLimit && (
              <p className={charHintClass} aria-live="polite">
                {titleLen} / {TITLE_MAX}
              </p>
            )}

            <Textarea
              id="ticket-description"
              label="Description"
              placeholder="What's happening? What have you already tried? Any error messages or screenshots?"
              value={values.description}
              onChange={(e) => setField("description", e.target.value)}
              error={fieldErrors.description}
              rows={6}
              required
            />
          </section>

          {/* ── Section 2: Classification ───────────────── */}
          <section
            className="ticket-submission-form__section"
            aria-labelledby="section-classification"
          >
            <div className="ticket-submission-form__section-header">
              <h2
                className="ticket-submission-form__section-title"
                id="section-classification"
              >
                Classification
              </h2>
              <p className="ticket-submission-form__section-hint">
                Accurate classification helps route your ticket to the right team faster.
              </p>
            </div>

            <div className="ticket-submission-form__row">
              <Select
                id="ticket-priority"
                label="Priority"
                value={values.priority}
                onChange={(e) => setField("priority", e.target.value)}
                options={PRIORITY_OPTIONS}
                placeholder="Select priority"
                error={fieldErrors.priority}
                required
              />

              {!isLoadingCategories && !hasCategoryOptions ? (
                <Input
                  id="ticket-category"
                  label="Category ID"
                  placeholder="Paste a category UUID…"
                  value={values.categoryId}
                  onChange={(e) => setField("categoryId", e.target.value)}
                  error={fieldErrors.categoryId || "Category list unavailable — enter a category UUID directly."}
                  required
                />
              ) : (
                <Select
                  id="ticket-category"
                  label="Category"
                  value={values.categoryId}
                  onChange={(e) => setField("categoryId", e.target.value)}
                  options={categoryOptions}
                  placeholder={isLoadingCategories ? "Loading categories…" : "Select category"}
                  error={fieldErrors.categoryId}
                  disabled={isLoadingCategories}
                  required
                />
              )}
            </div>
          </section>

          {/* ── Section 3: Attachments ──────────────────── */}
          <section
            className="ticket-submission-form__section"
            aria-labelledby="section-attachments"
          >
            <div className="ticket-submission-form__section-header">
              <h2
                className="ticket-submission-form__section-title"
                id="section-attachments"
              >
                Attachments{" "}
                <span
                  style={{
                    fontWeight: "var(--font-weight-regular)",
                    textTransform: "none",
                    letterSpacing: 0,
                    color: "var(--color-text-secondary)",
                    fontSize: "var(--font-size-xs)",
                  }}
                >
                  (optional)
                </span>
              </h2>
            </div>

            <div className="ticket-submission-form__upload-zone">
              <FileUpload
                id="ticket-attachments"
                files={files}
                onAddFiles={addFiles}
                onRemoveFile={removeFile}
                error={fileError}
                disabled={isSubmitting}
                accept={ACCEPT_ATTRIBUTE}
              />
            </div>

            {/* Constraint pills */}
            <div
              className="ticket-submission-form__constraints"
              aria-label="Attachment constraints"
            >
              <span className="ticket-submission-form__constraint-pill">
                <LuFileType aria-hidden="true" />
                {ALLOWED_TYPES}
              </span>
              <span className="ticket-submission-form__constraint-pill">
                <LuWeight aria-hidden="true" />
                {formatFileSize(MAX_FILE_SIZE_BYTES)} per file
              </span>
              <span className="ticket-submission-form__constraint-pill">
                <LuPaperclip aria-hidden="true" />
                {formatFileSize(MAX_TOTAL_UPLOAD_SIZE_BYTES)} total
              </span>
              <span className="ticket-submission-form__constraint-pill">
                <LuFiles aria-hidden="true" />
                {MAX_FILES} files max
              </span>
            </div>
          </section>

          {/* ── Actions ─────────────────────────────────── */}
          <div className="ticket-submission-form__actions">
            <p className="ticket-submission-form__actions-hint">
              Fields marked <span style={{ color: "var(--color-danger)" }}>*</span> are required.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.TICKETS)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting…" : "Submit ticket"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
