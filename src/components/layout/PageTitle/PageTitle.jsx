import PropTypes from "prop-types";
import "./PageTitle.css";

/**
 * PageTitle
 *
 * Consistent page heading used at the top of every dashboard/page,
 * pairing a title with an optional supporting subtitle and optional
 * action slot (e.g. a "New Ticket" button).
 *
 * @param {string} title
 * @param {string} [subtitle]
 * @param {React.ReactNode} [action]
 *
 * @example
 * <PageTitle title="Ticket Queue" subtitle="All tickets." action={<Button>New</Button>} />
 */
export default function PageTitle({ title, subtitle = "", action }) {
  return (
    <div className="page-title">
      <div className="page-title__row">
        <div>
          <h1 className="page-title__heading">{title}</h1>

          {subtitle && (
            <p className="page-title__subtitle">
              {subtitle}
            </p>
          )}
        </div>

        {action && (
          <div className="page-title__action">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

PageTitle.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  action: PropTypes.node,
};
