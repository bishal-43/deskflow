import { useState, useRef } from "react";
import PropTypes from "prop-types";
import { LuCloudUpload, LuFileText, LuX } from "react-icons/lu";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { showToast } from "@/components/ui/Toast";

import "./Dashboard.css";

const CATEGORY_OPTIONS = [
  { value: "Technical", label: "Technical" },
  { value: "SoftwareIssue", label: "Software" },
  { value: "NetworkIssue", label: "Network" },
  { value: "AccessRequest", label: "Access Request" },
  { value: "Other", label: "Other" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export default function NewTicketView({ onSubmit }) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("low");
  const [description, setDescription] = useState("");

  // Attachment state
  const [attachment, setAttachment] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  // File validation
  const validateAndSetFile = (file) => {
    if (!file) return;

    // Check extension
    const allowedExtensions = ["png", "pdf", "jpf", "jpg", "jpeg"];
    const fileExt = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(fileExt)) {
      showToast.error("Invalid file format. Allowed formats: PNG, PDF, JPF, JPG.");
      return;
    }

    // Check size: 10 MB = 10 * 1024 * 1024 bytes
    const maxSizeBytes = 10 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      showToast.error("File is too large. Maximum size is 10 MB.");
      return;
    }

    // Proceed to mock upload progress
    setAttachment(file);
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          showToast.success("File uploaded successfully.");
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAttachment(null);
    setUploadProgress(0);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!subject.trim()) nextErrors.subject = "Subject is required.";
    if (!category) nextErrors.category = "Please select a category.";
    if (!priority) nextErrors.priority = "Please select a priority.";
    if (!description.trim()) nextErrors.description = "Description is required.";

    if (isUploading) {
      showToast.error("Please wait for attachment upload to complete.");
      return;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      subject,
      category,
      priority,
      description,
      attachment: attachment ? { name: attachment.name, size: attachment.size } : null,
    });
  };

  return (
    <Card title="Raise a New Ticket" padding="md">
      <form onSubmit={handleSubmit} className="ticket-form">
        <Input
          id="subject"
          label="Subject"
          placeholder="e.g. Photoshop crashes on launch"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          error={errors.subject}
          required
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-md)" }}>
          <Select
            id="category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={CATEGORY_OPTIONS}
            error={errors.category}
            placeholder="Select category"
            required
          />

          <Select
            id="priority"
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={PRIORITY_OPTIONS}
            error={errors.priority}
            required
          />
        </div>

        {/* Textarea Description */}
        <div className={`input-group ${errors.description ? "input-group--error" : ""}`} style={{ width: "100%" }}>
          <label htmlFor="description" className="input-group__label">
            Description <span className="input-group__required">*</span>
          </label>
          <textarea
            id="description"
            className={`input textarea ${errors.description ? "input--error" : ""}`}
            placeholder="Please detail your request or technical issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          {errors.description && (
            <p className="input-group__error">{errors.description}</p>
          )}
        </div>

        {/* File Attachment Uploader */}
        <div className="file-upload-group">
          <label className="file-upload-label">Attachment</label>

          <input
            ref={fileInputRef}
            type="file"
            id="file-upload-input"
            style={{ display: "none" }}
            onChange={handleFileChange}
            accept=".png,.pdf,.jpf,.jpg,.jpeg"
          />

          {!attachment ? (
            <div
              className={`dropzone ${dragActive ? "dropzone--active" : ""}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <LuCloudUpload className="dropzone__icon" />
              <p className="dropzone__text">
                Drag and drop your file here, or <span>browse files</span>
              </p>
              <p className="dropzone__hint">
                Supports PNG, PDF, JPF, JPG up to 10MB
              </p>
            </div>
          ) : (
            <div className="preview-card">
              <div className="preview-card__details">
                <LuFileText className="preview-card__icon" />
                <div className="preview-card__info">
                  <span className="preview-card__name">{attachment.name}</span>
                  <span className="preview-card__size">
                    {(attachment.size / (1024 * 1024)).toFixed(2)} MB
                  </span>

                  {/* Upload Progress Bar */}
                  <div className="preview-card__progress-container">
                    <div
                      className={`preview-card__progress-bar ${uploadProgress === 100 ? "preview-card__progress-bar--complete" : ""
                        }`}
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="preview-card__remove"
                onClick={handleRemoveFile}
                title="Remove attachment"
              >
                <LuX />
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: "var(--space-md)" }}>
          <Button type="submit" disabled={isUploading} fullWidth>
            {isUploading ? "Uploading file..." : "Submit ticket"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

NewTicketView.propTypes = {
  onSubmit: PropTypes.func.isRequired,
};
