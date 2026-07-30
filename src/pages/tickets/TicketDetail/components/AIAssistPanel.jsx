import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { LuBrain, LuCircleAlert, LuChevronRight } from "react-icons/lu";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import Loader from "@/components/ui/Loader";
import { classifyCategory, predictPriority, getSimilarTickets } from "@/services/aiService";
import { updateTicket } from "@/services/ticketService";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import "./AIAssistPanel.css";

export default function AIAssistPanel({ ticket, categoryMap, onUpdateSuccess }) {
  const navigate = useNavigate();
  const { role } = useAuth();
  const canUpdate = role?.toUpperCase() === "AGENT" || role?.toUpperCase() === "ADMIN";

  // Category State
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryError, setCategoryError] = useState(false);
  const [categoryPrediction, setCategoryPrediction] = useState(null);

  // Priority State
  const [priorityLoading, setPriorityLoading] = useState(false);
  const [priorityError, setPriorityError] = useState(false);
  const [priorityPrediction, setPriorityPrediction] = useState(null);

  // Similar Tickets State
  const [similarTickets, setSimilarTickets] = useState([]);
  const [similarTicketsLoading, setSimilarTicketsLoading] = useState(false);
  const [similarTicketsError, setSimilarTicketsError] = useState(false);

  // Accept & Override states
  const [isOverridingCategory, setIsOverridingCategory] = useState(false);
  const [selectedCategoryOverride, setSelectedCategoryOverride] = useState("");
  const [isCategoryUpdating, setIsCategoryUpdating] = useState(false);
  const [categoryUpdateError, setCategoryUpdateError] = useState("");
  const [appliedCategoryId, setAppliedCategoryId] = useState(null);

  const [isOverridingPriority, setIsOverridingPriority] = useState(false);
  const [selectedPriorityOverride, setSelectedPriorityOverride] = useState("");
  const [isPriorityUpdating, setIsPriorityUpdating] = useState(false);
  const [priorityUpdateError, setPriorityUpdateError] = useState("");
  const [appliedPriority, setAppliedPriority] = useState(null);

  // Category mapping helper
  const findCategoryUuid = (suggestedName) => {
    if (!suggestedName || !categoryMap) return null;
    const normalizedSuggest = suggestedName.toLowerCase().replace(/_/g, " ").trim();
    const entry = Object.entries(categoryMap).find(([_, dbName]) => {
      return dbName.toLowerCase().replace(/_/g, " ").trim() === normalizedSuggest;
    });
    return entry ? entry[0] : null;
  };

  const suggestedCategoryUuid = categoryPrediction ? findCategoryUuid(categoryPrediction.category) : null;
  const isCategoryMappable = categoryPrediction ? suggestedCategoryUuid !== null : false;

  // If the ticket's current category already matches the AI suggestion, treat it as accepted.
  // This handles the case where the ticket was already categorized before the panel loaded.
  const isSuggestionAlreadyApplied =
    suggestedCategoryUuid && ticket?.categoryId && suggestedCategoryUuid === ticket.categoryId;

  // Effective applied category: either manually applied this session, or suggestion already matches ticket
  const effectiveAppliedCategoryId = appliedCategoryId || (isSuggestionAlreadyApplied ? suggestedCategoryUuid : null);

  // Effective applied priority: either manually applied this session
  const effectiveAppliedPriority = appliedPriority ||
    (priorityPrediction &&
     priorityPrediction.priority &&
     (priorityPrediction.priority || "").toLowerCase() !== "needs manual triage" &&
     ticket?.priority &&
     priorityPrediction.priority.toUpperCase() === ticket.priority.toUpperCase()
       ? ticket.priority
       : null);

  // 1. Fetch Category Suggestion
  useEffect(() => {
    if (!ticket) return undefined;

    let isCancelled = false;
    setCategoryLoading(true);
    setCategoryError(false);
    setCategoryPrediction(null);
    setIsOverridingCategory(false);
    setCategoryUpdateError("");
    setAppliedCategoryId(null);

    classifyCategory({ title: ticket.title, body: ticket.description || "" })
      .then((res) => {
        if (isCancelled) return;
        setCategoryPrediction(res);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error("Category classification failed:", err);
        setCategoryError(true);
      })
      .finally(() => {
        if (!isCancelled) setCategoryLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [ticket?.id]);

  // 2. Fetch Priority Suggestion (chains after Category resolves)
  useEffect(() => {
    if (!ticket || categoryLoading) return undefined;

    let isCancelled = false;
    setPriorityLoading(true);
    setPriorityError(false);
    setPriorityPrediction(null);
    setIsOverridingPriority(false);
    setPriorityUpdateError("");
    setAppliedPriority(null);

    // Resolve Category string
    let resolvedCategory = null;
    if (categoryPrediction && categoryPrediction.category) {
      resolvedCategory = categoryPrediction.category;
    } else if (ticket.categoryId && categoryMap && categoryMap[ticket.categoryId]) {
      resolvedCategory = categoryMap[ticket.categoryId];
    }

    const payload = {
      subject: ticket.title,
      description: ticket.description || "",
    };
    if (resolvedCategory) {
      payload.category = resolvedCategory;
    }

    predictPriority(payload)
      .then((res) => {
        if (isCancelled) return;
        setPriorityPrediction(res);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error("Priority prediction failed:", err);
        setPriorityError(true);
      })
      .finally(() => {
        if (!isCancelled) setPriorityLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [ticket?.id, categoryLoading]);

  // 3. Fetch Similar Tickets
  useEffect(() => {
    if (!ticket) return undefined;

    let isCancelled = false;
    setSimilarTicketsLoading(true);
    setSimilarTicketsError(false);
    setSimilarTickets([]);

    getSimilarTickets(ticket.id)
      .then((res) => {
        if (isCancelled) return;
        const ticketsList = res?.similar_tickets || res || [];
        const filtered = ticketsList.filter((t) => (t.ticket_id || t.id) !== ticket.id);
        setSimilarTickets(filtered);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error("Failed to load similar tickets:", err);
        setSimilarTicketsError(true);
      })
      .finally(() => {
        if (!isCancelled) setSimilarTicketsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [ticket?.id]);

  // Accept Category Handler
  const handleAcceptCategory = async () => {
    if (!isCategoryMappable || !suggestedCategoryUuid || isCategoryUpdating) return;
    setIsCategoryUpdating(true);
    setCategoryUpdateError("");
    try {
      const selectedName = categoryMap[suggestedCategoryUuid] || categoryPrediction?.category;
      const aiFeedback = {
        predictedCategory: categoryPrediction?.category || null,
        selectedCategory: selectedName,
        categoryAccepted: true,
        predictedPriority: priorityPrediction?.priority || null,
        selectedPriority: ticket.priority,
        priorityAccepted: priorityPrediction ? (ticket.priority === priorityPrediction.priority.toUpperCase()) : false,
        predictionConfidence: {
          category: categoryPrediction?.confidence || null,
          priority: priorityPrediction?.confidence || null
        }
      };

      await updateTicket(ticket, { 
        categoryId: suggestedCategoryUuid,
        aiFeedback
      });
      setAppliedCategoryId(suggestedCategoryUuid);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setCategoryUpdateError(err.message || "Failed to update category.");
    } finally {
      setIsCategoryUpdating(false);
    }
  };

  // Override Category Save Handler
  const handleSaveCategoryOverride = async () => {
    if (!selectedCategoryOverride || isCategoryUpdating) return;
    setIsCategoryUpdating(true);
    setCategoryUpdateError("");
    try {
      const selectedName = categoryMap[selectedCategoryOverride] || null;
      const aiFeedback = {
        predictedCategory: categoryPrediction?.category || null,
        selectedCategory: selectedName,
        categoryAccepted: false,
        predictedPriority: priorityPrediction?.priority || null,
        selectedPriority: ticket.priority,
        priorityAccepted: priorityPrediction ? (ticket.priority === priorityPrediction.priority.toUpperCase()) : false,
        predictionConfidence: {
          category: categoryPrediction?.confidence || null,
          priority: priorityPrediction?.confidence || null
        }
      };

      await updateTicket(ticket, { 
        categoryId: selectedCategoryOverride,
        aiFeedback
      });
      setAppliedCategoryId(selectedCategoryOverride);
      setIsOverridingCategory(false);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setCategoryUpdateError(err.message || "Failed to update category.");
    } finally {
      setIsCategoryUpdating(false);
    }
  };

  // Accept Priority Handler
  const handleAcceptPriority = async () => {
    if (!priorityPrediction?.priority || isPriorityUpdating) return;
    const priorityVal = priorityPrediction.priority.toUpperCase();
    setIsPriorityUpdating(true);
    setPriorityUpdateError("");
    try {
      const currentCatName = categoryMap[ticket.categoryId] || ticket.categoryName || null;
      const aiFeedback = {
        predictedCategory: categoryPrediction?.category || null,
        selectedCategory: currentCatName,
        categoryAccepted: categoryPrediction ? (currentCatName?.toLowerCase().replace(/_/g, " ").trim() === categoryPrediction.category.toLowerCase().replace(/_/g, " ").trim()) : false,
        predictedPriority: priorityPrediction?.priority || null,
        selectedPriority: priorityPrediction?.priority || null,
        priorityAccepted: true,
        predictionConfidence: {
          category: categoryPrediction?.confidence || null,
          priority: priorityPrediction?.confidence || null
        }
      };

      await updateTicket(ticket, { 
        priority: priorityVal,
        aiFeedback
      });
      setAppliedPriority(priorityVal);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setPriorityUpdateError(err.message || "Failed to update priority.");
    } finally {
      setIsPriorityUpdating(false);
    }
  };

  // Override Priority Save Handler
  const handleSavePriorityOverride = async () => {
    if (!selectedPriorityOverride || isPriorityUpdating) return;
    setIsPriorityUpdating(true);
    setPriorityUpdateError("");
    try {
      const currentCatName = categoryMap[ticket.categoryId] || ticket.categoryName || null;
      const aiFeedback = {
        predictedCategory: categoryPrediction?.category || null,
        selectedCategory: currentCatName,
        categoryAccepted: categoryPrediction ? (currentCatName?.toLowerCase().replace(/_/g, " ").trim() === categoryPrediction.category.toLowerCase().replace(/_/g, " ").trim()) : false,
        predictedPriority: priorityPrediction?.priority || null,
        selectedPriority: selectedPriorityOverride,
        priorityAccepted: false,
        predictionConfidence: {
          category: categoryPrediction?.confidence || null,
          priority: priorityPrediction?.confidence || null
        }
      };

      await updateTicket(ticket, { 
        priority: selectedPriorityOverride,
        aiFeedback
      });
      setAppliedPriority(selectedPriorityOverride);
      setIsOverridingPriority(false);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setPriorityUpdateError(err.message || "Failed to update priority.");
    } finally {
      setIsPriorityUpdating(false);
    }
  };

  if (!ticket) {
    return (
      <Card title="AI Assist">
        <div className="ai-assist-panel__empty">
          <LuBrain className="ai-assist-panel__empty-icon" />
          <p>No ticket data loaded.</p>
        </div>
      </Card>
    );
  }

  // Categories list for override dropdown
  const categoriesList = categoryMap
    ? Object.entries(categoryMap).map(([id, name]) => ({ id, name }))
    : [];

  return (
    <Card title={
      <div className="ai-assist-panel__card-title">
        <LuBrain className="ai-assist-panel__title-icon" />
        <span>AI Assist</span>
      </div>
    }>
      <div className="ai-assist-panel__content">
        {/* Suggested Category Section */}
        <section className="ai-assist-panel__section" aria-labelledby="ai-suggested-category-title">
          <div className="ai-assist-panel__section-header">
            <h4 id="ai-suggested-category-title" className="ai-assist-panel__section-label">Suggested Category</h4>
            {!categoryLoading && !categoryError && categoryPrediction && !isOverridingCategory && !effectiveAppliedCategoryId && (
              <div className="ai-assist-panel__confidence-wrapper">
                <span className="ai-assist-panel__confidence-label">Confidence</span>
                <span className="ai-assist-panel__confidence-badge">
                  {Math.round((categoryPrediction.confidence || 0) * 100)}%
                </span>
              </div>
            )}
          </div>

          {categoryLoading ? (
            <div className="ai-assist-panel__inline-loader">
              <Loader label="Predicting category..." />
            </div>
          ) : categoryError ? (
            <div className="ai-assist-panel__inline-error">
              <LuCircleAlert />
              <span>Failed to load category prediction.</span>
            </div>
          ) : effectiveAppliedCategoryId ? (
            <div className="ai-assist-panel__suggestion-container">
              <div className="ai-assist-panel__suggestion-row">
                <span className="ai-assist-panel__suggestion-value">
                  {categoryMap[effectiveAppliedCategoryId] || effectiveAppliedCategoryId}
                </span>
                <span className="ai-assist-panel__applied-badge">✓ Applied</span>
              </div>
            </div>
          ) : isOverridingCategory ? (
            <div className="ai-assist-panel__override-container">
              <div className="ai-assist-panel__form-group">
                <select
                  value={selectedCategoryOverride}
                  onChange={(e) => setSelectedCategoryOverride(e.target.value)}
                  disabled={isCategoryUpdating}
                  className="ai-assist-panel__select"
                  aria-label="Select override category"
                >
                  <option value="" disabled>Select category...</option>
                  {categoriesList.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <div className="ai-assist-panel__actions">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={isCategoryUpdating || !selectedCategoryOverride}
                    onClick={handleSaveCategoryOverride}
                  >
                    {isCategoryUpdating ? "Saving..." : "Save"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isCategoryUpdating}
                    onClick={() => {
                      setIsOverridingCategory(false);
                      setCategoryUpdateError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
              {categoryUpdateError && (
                <div className="ai-assist-panel__inline-error">
                  <LuCircleAlert />
                  <span>{categoryUpdateError}</span>
                </div>
              )}
            </div>
          ) : categoryPrediction ? (
            <div className="ai-assist-panel__suggestion-container">
              <div className="ai-assist-panel__suggestion-row">
                <span className="ai-assist-panel__suggestion-value">{categoryPrediction.category}</span>
                {canUpdate && (
                  <div className="ai-assist-panel__actions">
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={!isCategoryMappable || isCategoryUpdating}
                      onClick={handleAcceptCategory}
                    >
                      {isCategoryUpdating ? "Applying..." : "Accept"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isCategoryUpdating}
                      onClick={() => {
                        setSelectedCategoryOverride(ticket.categoryId || "");
                        setIsOverridingCategory(true);
                      }}
                    >
                      Override
                    </Button>
                  </div>
                )}
              </div>
              {!isCategoryMappable && (
                <div className="ai-assist-panel__mapping-warning">
                  <span>Category mapping unavailable for this suggestion.</span>
                </div>
              )}
              {categoryUpdateError && (
                <div className="ai-assist-panel__inline-error">
                  <LuCircleAlert />
                  <span>{categoryUpdateError}</span>
                </div>
              )}
            </div>
          ) : (
            <span className="ai-assist-panel__none">No category suggestion available.</span>
          )}
        </section>

        {/* Suggested Priority Section */}
        <section className="ai-assist-panel__section" aria-labelledby="ai-suggested-priority-title">
          <div className="ai-assist-panel__section-header">
            <h4 id="ai-suggested-priority-title" className="ai-assist-panel__section-label">Suggested Priority</h4>
            {!priorityLoading && !priorityError && priorityPrediction && 
             priorityPrediction.status !== "manual_triage_required" &&
             (priorityPrediction.priority || "").toLowerCase() !== "needs manual triage" &&
             !isOverridingPriority && !effectiveAppliedPriority && (
              <div className="ai-assist-panel__confidence-wrapper">
                <span className="ai-assist-panel__confidence-label">Confidence</span>
                <span className="ai-assist-panel__confidence-badge">
                  {Math.round((priorityPrediction.confidence || 0) * 100)}%
                </span>
              </div>
            )}
          </div>

          {priorityLoading ? (
            <div className="ai-assist-panel__inline-loader">
              <Loader label="Predicting priority..." />
            </div>
          ) : priorityError ? (
            <div className="ai-assist-panel__inline-error">
              <LuCircleAlert />
              <span>Failed to load priority prediction.</span>
            </div>
          ) : effectiveAppliedPriority ? (
            <div className="ai-assist-panel__suggestion-container">
              <div className="ai-assist-panel__suggestion-row">
                <StatusBadge status={effectiveAppliedPriority} />
                <span className="ai-assist-panel__applied-badge">✓ Applied</span>
              </div>
            </div>
          ) : isOverridingPriority ? (
            <div className="ai-assist-panel__override-container">
              <div className="ai-assist-panel__form-group">
                <select
                  value={selectedPriorityOverride}
                  onChange={(e) => setSelectedPriorityOverride(e.target.value)}
                  disabled={isPriorityUpdating}
                  className="ai-assist-panel__select"
                  aria-label="Select override priority"
                >
                  <option value="" disabled>Select priority...</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
                <div className="ai-assist-panel__actions">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={isPriorityUpdating || !selectedPriorityOverride}
                    onClick={handleSavePriorityOverride}
                  >
                    {isPriorityUpdating ? "Saving..." : "Save"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPriorityUpdating}
                    onClick={() => {
                      setIsOverridingPriority(false);
                      setPriorityUpdateError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
              {priorityUpdateError && (
                <div className="ai-assist-panel__inline-error">
                  <LuCircleAlert />
                  <span>{priorityUpdateError}</span>
                </div>
              )}
            </div>
          ) : priorityPrediction ? (
            (priorityPrediction.status === "manual_triage_required" ||
             (priorityPrediction.priority || "").toLowerCase() === "needs manual triage") ? (
              <div className="ai-assist-panel__suggestion-container">
                <div className="ai-assist-panel__suggestion-row">
                  <span className="ai-assist-panel__manual-review">Manual review required</span>
                  {canUpdate && (
                    <div className="ai-assist-panel__actions">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedPriorityOverride(ticket.priority || "");
                          setIsOverridingPriority(true);
                        }}
                      >
                        Override
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="ai-assist-panel__suggestion-container">
                <div className="ai-assist-panel__suggestion-row">
                  <StatusBadge status={priorityPrediction.priority} />
                  {canUpdate && (
                    <div className="ai-assist-panel__actions">
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={isPriorityUpdating}
                        onClick={handleAcceptPriority}
                      >
                        {isPriorityUpdating ? "Applying..." : "Accept"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPriorityUpdating}
                        onClick={() => {
                          setSelectedPriorityOverride(ticket.priority || "");
                          setIsOverridingPriority(true);
                        }}
                      >
                        Override
                      </Button>
                    </div>
                  )}
                </div>
                {priorityUpdateError && (
                  <div className="ai-assist-panel__inline-error">
                    <LuCircleAlert />
                    <span>{priorityUpdateError}</span>
                  </div>
                )}
              </div>
            )
          ) : (
            <span className="ai-assist-panel__none">No priority suggestion available.</span>
          )}
        </section>

        {/* Top Similar Tickets Section */}
        <section className="ai-assist-panel__section" aria-labelledby="ai-similar-tickets-title">
          <h4 id="ai-similar-tickets-title" className="ai-assist-panel__section-label">Top Similar Tickets</h4>

          {similarTicketsLoading ? (
            <div className="ai-assist-panel__inline-loader">
              <Loader label="Fetching similar tickets..." />
            </div>
          ) : similarTicketsError ? (
            <div className="ai-assist-panel__inline-error">
              <LuCircleAlert />
              <span>Failed to load similar tickets.</span>
            </div>
          ) : similarTickets.length > 0 ? (
            <ul className="ai-assist-panel__similar-list">
              {similarTickets.slice(0, 3).map((item) => {
                const targetId = item.ticket_id || item.id;
                const pct = item.similarity <= 1 ? Math.round(item.similarity * 100) : Math.round(item.similarity);
                return (
                  <li key={targetId} className="ai-assist-panel__similar-item">
                    <button
                      type="button"
                      className="ai-assist-panel__similar-link"
                      onClick={() => navigate(ROUTES.TICKET_DETAIL.replace(":id", targetId))}
                    >
                      <LuChevronRight className="ai-assist-panel__similar-bullet" />
                      <span className="ai-assist-panel__similar-title">{item.title}</span>
                      <span className="ai-assist-panel__similarity-badge">({pct}% match)</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div style={{ padding: "var(--space-xs) 0" }}>
              <span className="ai-assist-panel__none">No similar tickets found.</span>
            </div>
          )}
        </section>
      </div>
    </Card>
  );
}

AIAssistPanel.propTypes = {
  ticket: PropTypes.object,
  categoryMap: PropTypes.object,
  onUpdateSuccess: PropTypes.func,
};
