import { useState, useMemo } from "react";
import { useConfig } from "@/context/ConfigContext";
import {
  LuLogIn,
  LuKey,
  LuLock,
  LuMail,
  LuNetwork,
  LuDownload,
  LuLaptop,
  LuPrinter,
  LuGlobe,
  LuUserCheck,
  LuShieldAlert,
  LuBug,
  LuStar,
  LuZap,
  LuDollarSign,
  LuUsers,
  LuShoppingCart,
  LuPlane,
  LuCircleHelp,
  LuFileText,
  LuArrowRight,
  LuArrowDown,
  LuSearch,
} from "react-icons/lu";

const ICON_MAP = {
  Login: LuLogIn,
  Key: LuKey,
  Lock: LuLock,
  Mail: LuMail,
  Network: LuNetwork,
  Software: LuDownload,
  Hardware: LuLaptop,
  Printer: LuPrinter,
  Globe: LuGlobe,
  UserCheck: LuUserCheck,
  ShieldAlert: LuShieldAlert,
  Bug: LuBug,
  Star: LuStar,
  Zap: LuZap,
  Billing: LuDollarSign,
  HR: LuUsers,
  ShoppingCart: LuShoppingCart,
  Plane: LuPlane,
  Help: LuCircleHelp,
  File: LuFileText,
};

export default function PreviewRoutingTab() {
  const { draftConfig } = useConfig();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = useMemo(() => {
    let result = draftConfig.categories.filter((c) => c.status === "Active");
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((c) => c.category.toLowerCase().includes(q));
    }
    return result;
  }, [draftConfig.categories, searchQuery]);

  // Helper to match priority settings
  const getSlaDetails = (priorityName) => {
    const sla = draftConfig.slas.find(
      (s) => s.priority.toLowerCase() === priorityName.toLowerCase()
    );
    if (!sla) return "N/A SLA";
    return `${sla.firstResponseTime}h Response / ${sla.resolutionTime}h Resolve`;
  };

  return (
    <div className="tab-pane">
      <div className="tab-pane__header">
        <div>
          <h2 className="tab-pane__title">Preview Routing Flow</h2>
          <p className="tab-pane__subtitle">
            See a live simulation of how tickets are categorized, assigned, and tracked under your current drafts.
          </p>
        </div>
      </div>

      <div className="toolbar select-none">
        <div className="toolbar__search">
          <LuSearch className="toolbar__search-icon" />
          <input
            type="text"
            placeholder="Filter preview categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="toolbar__search-input"
          />
        </div>
        <div className="toolbar__hint">
          Showing active category workflows. Disabled categories are excluded.
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state__title">No Active Mappings to Preview</h3>
          <p className="empty-state__description">
            Adjust your search or make sure you have active categories configured in the previous tab.
          </p>
        </div>
      ) : (
        <div className="preview-grid select-none">
          {filteredCategories.map((c) => {
            const IconComponent = ICON_MAP[c.icon] || LuFileText;
            const slaText = getSlaDetails(c.defaultPriority);

            return (
              <div key={c.id} className="preview-card">
                <div className="preview-card__section preview-card__section--category">
                  <div className="preview-card__badge-tag">Category</div>
                  <div className="preview-card__info-row">
                    <div className="category-icon-wrapper">
                      <IconComponent className="category-cell-icon" />
                    </div>
                    <span className="preview-card__name">{c.category}</span>
                  </div>
                </div>

                <div className="preview-card__arrow">
                  <LuArrowDown className="arrow-down-icon" />
                  <LuArrowRight className="arrow-right-icon" />
                </div>

                <div className="preview-card__section preview-card__section--team">
                  <div className="preview-card__badge-tag">Assigned Team</div>
                  <div className="preview-card__name font-semibold">{c.assignedTeam}</div>
                  <div className="preview-card__sub-details text-xs">
                    Backup: {c.backupTeam}
                  </div>
                </div>

                <div className="preview-card__arrow">
                  <LuArrowDown className="arrow-down-icon" />
                  <LuArrowRight className="arrow-right-icon" />
                </div>

                <div className="preview-card__section preview-card__section--priority">
                  <div className="preview-card__badge-tag">Priority & SLA</div>
                  <div className="preview-card__info-row">
                    <span className={`priority-indicator priority-indicator--${c.defaultPriority.toLowerCase()}`} />
                    <span className="preview-card__name font-semibold">{c.defaultPriority}</span>
                  </div>
                  <div className="preview-card__sub-details text-xs font-medium text-secondary">
                    {slaText}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
