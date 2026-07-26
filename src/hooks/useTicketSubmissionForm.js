import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { fetchCategories } from "@/services/categoryService";
import { submitTicket } from "@/services/ticketService";
import { validateFields, validators } from "@/utils/validation";
import { validateNewFiles } from "@/utils/files";
import { showToast } from "@/components/ui/Toast";
import { ROUTES } from "@/constants/routes";

const INITIAL_VALUES = {
  title: "",
  description: "",
  priority: "MEDIUM",
  categoryId: "",
};

const VALIDATION_SCHEMA = {
  title: [
    validators.required("Title is required."),
    validators.maxLength(255, "Title must be 255 characters or fewer."),
  ],
  description: [validators.required("Description is required.")],
  priority: [validators.required("Priority is required.")],
  categoryId: [validators.required("Category is required.")],
};

/**
 * useTicketSubmissionForm
 *
 * Custom hook to manage form state, validation, file upload attachments,
 * category fetching, and submission for the Ticket Submission page.
 */
export function useTicketSubmissionForm() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState(null);

  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load categories on mount
  useEffect(() => {
    let isCancelled = false;
    setIsLoadingCategories(true);

    fetchCategories()
      .then((data) => {
        if (!isCancelled) {
          setCategories(data);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setCategories([]);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingCategories(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const setField = useCallback((fieldName, value) => {
    setValues((prev) => ({ ...prev, [fieldName]: value }));
    setFieldErrors((prev) => {
      if (prev[fieldName]) {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      }
      return prev;
    });
  }, []);

  const addFiles = useCallback((newFiles) => {
    setFiles((prevFiles) => {
      const { accepted, error } = validateNewFiles(newFiles, prevFiles);
      setFileError(error || null);
      if (accepted.length > 0) {
        return [...prevFiles, ...accepted];
      }
      return prevFiles;
    });
  }, []);

  const removeFile = useCallback((indexToRemove) => {
    setFiles((prevFiles) => {
      const updated = prevFiles.filter((_, idx) => idx !== indexToRemove);
      setFileError(null);
      return updated;
    });
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      if (e && typeof e.preventDefault === "function") {
        e.preventDefault();
      }

      const errors = validateFields(values, VALIDATION_SCHEMA);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return;
      }

      setFieldErrors({});
      setIsSubmitting(true);

      try {
        const ticketPayload = {
          title: values.title.trim(),
          description: values.description.trim(),
          priority: values.priority,
          categoryId: values.categoryId,
          createdBy: user?.id,
        };

        await submitTicket(ticketPayload, files);
        showToast.success("Ticket submitted successfully!");
        navigate(ROUTES.TICKETS);
      } catch (err) {
        showToast.error(err?.message || "Failed to submit ticket. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, files, user, navigate]
  );

  return {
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
  };
}
