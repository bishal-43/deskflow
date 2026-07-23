import { useState } from "react";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useLeaderboard } from "./useLeaderboard";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Leaderboard.css";

export default function AgentLeaderboard() {
  const [filter, setFilter] = useState("this-week");
  const { data, isLoading, isError, error, refetch, resolveDemo, isResolving } = useLeaderboard(filter);

  const handleDemoResolve = async () => {
    await resolveDemo();
  };

  const rankings = data?.rankings || [];
  const userStats = data?.userStats || { rank: "-", points: 0, streak: 0, badges: 0 };

  return (
    <div className="agent-leaderboard-page">
      <div className="leaderboard-header-row">
        <PageTitle
          title="Leaderboard"
          subtitle="This week - resets every Monday 12:00 AM"
        />

        <div className="header-button-group" role="group" aria-label="Leaderboard filter options">
          <button
            type="button"
            className={`header-group-btn ${filter === "this-week" ? "header-group-btn--active" : ""}`}
            onClick={() => setFilter("this-week")}
          >
            This week
          </button>
          <button
            type="button"
            className={`header-group-btn ${filter === "all-time" ? "header-group-btn--active" : ""}`}
            onClick={() => setFilter("all-time")}
          >
            All-time
          </button>
        </div>
      </div>

      {/* Skeletons / Loader for stats */}
      {isLoading || !data ? (
        <div style={{ display: "flex", gap: "var(--space-md)", marginBottom: "var(--space-lg)", width: "100%" }}>
          <div className="exec-skeleton-card" style={{ flex: 1 }} />
          <div className="exec-skeleton-card" style={{ flex: 1 }} />
          <div className="exec-skeleton-card" style={{ flex: 1 }} />
          <div className="exec-skeleton-card" style={{ flex: 1 }} />
        </div>
      ) : (
        <div className="leaderboard-stats-grid">
          <Card title="YOUR RANK" padding="sm">
            <p className="metric-card-value">#{userStats.rank}</p>
            <div className="metric-card-trend trend-good">
              <span>↑ 2 from last week</span>
            </div>
          </Card>

          <Card title="YOUR POINTS" padding="sm">
            <p className="metric-card-value">{userStats.points.toLocaleString()}</p>
            <div className="metric-card-trend trend-good">
              <span>+180 this week</span>
            </div>
          </Card>

          <Card title="CURRENT STREAK" padding="sm">
            <p className="metric-card-value">{userStats.streak} days</p>
            <div className="metric-card-trend trend-good">
              <span>clean resolutions</span>
            </div>
          </Card>

          <Card title="BADGES EARNED" padding="sm">
            <p className="metric-card-value">{userStats.badges}</p>
            <div className="metric-card-trend trend-good">
              <span>+1 this week</span>
            </div>
          </Card>
        </div>
      )}

      {/* Rankings List */}
      {isError && (
        <div className="exec-retry-container" role="alert">
          <p className="exec-retry-error">Failed to load leaderboard rankings.</p>
          <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
            {error?.message}
          </p>
          <Button onClick={refetch} variant="secondary">
            Retry Loading
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="rankings-list">
          <div className="leaderboard-skeleton" />
          <div className="leaderboard-skeleton" />
          <div className="leaderboard-skeleton" />
          <div className="leaderboard-skeleton" />
        </div>
      ) : (
        <div className="rankings-list">
          {rankings.map((user) => {
            const isCurrentUser = user.avatar === "PS";
            const isNoStreak = user.streak.includes("no active");
            return (
              <div
                key={user.name}
                className={`ranking-row ${isCurrentUser ? "ranking-row--active" : ""}`}
              >
                <span className="ranking-rank">{user.rank}</span>
                <span className="ranking-avatar">{user.avatar}</span>
                <div className="ranking-details">
                  <div className="ranking-details-header">
                    <span className="ranking-name">
                      {user.name} {isCurrentUser && "(you)"}
                    </span>
                    <div className="ranking-badges">
                      {user.badges.map((b, idx) => (
                        <span key={idx} title="User badge">
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className={`ranking-streak ${!isNoStreak ? "ranking-streak-active" : ""}`}>
                    {user.streak}
                  </span>
                </div>
                <div>
                  <div className="ranking-points-value">{user.points.toLocaleString()}</div>
                  <div className="ranking-points-label">points</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: "var(--space-lg)" }}>
        <Button
          onClick={handleDemoResolve}
          disabled={isResolving || isLoading}
          variant="secondary"
          style={{ backgroundColor: "#0f766e" }} // dark teal matching screenshot
        >
          {isResolving ? "Resolving..." : "✓ Demo: resolve a ticket cleanly"}
        </Button>
      </div>
    </div>
  );
}
