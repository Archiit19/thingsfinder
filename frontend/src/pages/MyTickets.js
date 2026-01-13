import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import "./MyTickets.css";

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await api.get("/tickets");
      setTickets(response.data.data);
    } catch (error) {
      toast.error("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Pending: { class: "badge-pending", icon: "⏳" },
      Approved: { class: "badge-approved", icon: "✅" },
      Rejected: { class: "badge-rejected", icon: "❌" },
    };
    return badges[status] || badges["Pending"];
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredTickets =
    filter === "All"
      ? tickets
      : tickets.filter((ticket) => ticket.status === filter);

  if (loading) {
    return <Loading text="Loading your tickets..." />;
  }

  return (
    <div className="my-tickets-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Tickets</h1>
          <p className="page-subtitle">Track your item claims</p>
        </div>

        {/* Stats */}
        <div className="tickets-stats">
          <div className="stat-card" onClick={() => setFilter("All")}>
            <span className="stat-value">{tickets.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div
            className="stat-card pending"
            onClick={() => setFilter("Pending")}
          >
            <span className="stat-value">
              {tickets.filter((t) => t.status === "Pending").length}
            </span>
            <span className="stat-label">Pending</span>
          </div>
          <div
            className="stat-card approved"
            onClick={() => setFilter("Approved")}
          >
            <span className="stat-value">
              {tickets.filter((t) => t.status === "Approved").length}
            </span>
            <span className="stat-label">Approved</span>
          </div>
          <div
            className="stat-card rejected"
            onClick={() => setFilter("Rejected")}
          >
            <span className="stat-value">
              {tickets.filter((t) => t.status === "Rejected").length}
            </span>
            <span className="stat-label">Rejected</span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="tabs">
          {["All", "Pending", "Approved", "Rejected"].map((tab) => (
            <button
              key={tab}
              className={`tab ${filter === tab ? "active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab} (
              {tab === "All"
                ? tickets.length
                : tickets.filter((t) => t.status === tab).length}
              )
            </button>
          ))}
        </div>

        {/* Tickets List */}
        {filteredTickets.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">🎫</span>
            <h3 className="empty-state-title">No tickets found</h3>
            <p className="empty-state-text">
              {tickets.length === 0
                ? "You haven't raised any claims yet."
                : `No ${filter.toLowerCase()} tickets.`}
            </p>
            <Link to="/" className="btn btn-primary">
              Browse Items
            </Link>
          </div>
        ) : (
          <div className="tickets-list">
            {filteredTickets.map((ticket, index) => {
              const statusBadge = getStatusBadge(ticket.status);
              const imageUrl = ticket.item?.photo
                ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${ticket.item.photo}`
                : null;

              return (
                <div
                  key={ticket._id}
                  className="ticket-card"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="ticket-item-preview">
                    {imageUrl ? (
                      <img src={imageUrl} alt={ticket.item?.name} />
                    ) : (
                      <div className="ticket-item-placeholder">📦</div>
                    )}
                  </div>

                  <div className="ticket-content">
                    <div className="ticket-header">
                      <h3 className="ticket-item-name">
                        {ticket.item?.name || "Unknown Item"}
                      </h3>
                      <span className={`badge ${statusBadge.class}`}>
                        {statusBadge.icon} {ticket.status}
                      </span>
                    </div>

                    <p className="ticket-proof">
                      <strong>Your Proof:</strong>{" "}
                      {ticket.proofDescription.substring(0, 150)}
                      {ticket.proofDescription.length > 150 && "..."}
                    </p>

                    <div className="ticket-meta">
                      <span>📅 Submitted: {formatDate(ticket.createdAt)}</span>
                      {ticket.reviewedAt && (
                        <span>
                          🔍 Reviewed: {formatDate(ticket.reviewedAt)}
                        </span>
                      )}
                    </div>

                    {ticket.adminNotes && (
                      <div
                        className={`admin-notes ${ticket.status.toLowerCase()}`}
                      >
                        <strong>Admin Notes:</strong> {ticket.adminNotes}
                      </div>
                    )}
                  </div>

                  <div className="ticket-actions">
                    <Link
                      to={`/items/${ticket.item?._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      View Item
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTickets;
