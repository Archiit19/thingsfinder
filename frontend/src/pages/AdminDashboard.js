import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import api from "../utils/api";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const location = useLocation();
  const isTicketsActive =
    location.pathname.includes("/admin/tickets") ||
    location.pathname === "/admin";

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1 className="page-title">👑 Admin Dashboard</h1>
          <p className="page-subtitle">Manage items and review claims</p>
        </div>

        <div className="admin-nav">
          <Link
            to="/admin"
            className={`admin-nav-link ${isTicketsActive ? "active" : ""}`}
          >
            🎫 Tickets
          </Link>
          <Link
            to="/admin/items"
            className={`admin-nav-link ${location.pathname === "/admin/items" ? "active" : ""}`}
          >
            📦 All Items
          </Link>
        </div>

        <Routes>
          <Route path="/" element={<AdminTickets />} />
          <Route path="/tickets" element={<AdminTickets />} />
          <Route path="/items" element={<AdminItems />} />
        </Routes>
      </div>
    </div>
  );
};

// Admin Tickets Component
const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Pending");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reviewData, setReviewData] = useState({ status: "", adminNotes: "" });
  const [submitting, setSubmitting] = useState(false);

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

  const openReviewModal = (ticket) => {
    setSelectedTicket(ticket);
    setReviewData({ status: "", adminNotes: "" });
    setReviewModalOpen(true);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.put(`/tickets/${selectedTicket._id}`, reviewData);
      toast.success(`Ticket ${reviewData.status.toLowerCase()} successfully!`);
      setReviewModalOpen(false);
      fetchTickets();
    } catch (error) {
      toast.error("Failed to update ticket");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Pending: "badge-pending",
      Approved: "badge-approved",
      Rejected: "badge-rejected",
    };
    return badges[status] || "badge-pending";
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
    filter === "All" ? tickets : tickets.filter((t) => t.status === filter);

  if (loading) {
    return <Loading text="Loading tickets..." />;
  }

  return (
    <div className="admin-section">
      <div className="admin-stats">
        <div className="stat-card" onClick={() => setFilter("All")}>
          <span className="stat-value">{tickets.length}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card pending" onClick={() => setFilter("Pending")}>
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

      <div className="tabs">
        {["All", "Pending", "Approved", "Rejected"].map((tab) => (
          <button
            key={tab}
            className={`tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {filteredTickets.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🎫</span>
          <h3 className="empty-state-title">
            No {filter.toLowerCase()} tickets
          </h3>
        </div>
      ) : (
        <div className="admin-tickets-list">
          {filteredTickets.map((ticket) => {
            const imageUrl = ticket.item?.photo
              ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${ticket.item.photo}`
              : null;
            const proofImageUrl = ticket.proofImage
              ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${ticket.proofImage}`
              : null;

            return (
              <div key={ticket._id} className="admin-ticket-card">
                <div className="ticket-info-grid">
                  <div className="ticket-item-section">
                    <h4>Claimed Item</h4>
                    <div className="ticket-item-preview">
                      {imageUrl ? (
                        <img src={imageUrl} alt={ticket.item?.name} />
                      ) : (
                        <div className="placeholder">📦</div>
                      )}
                      <div className="ticket-item-details">
                        <strong>{ticket.item?.name}</strong>
                        <span>📍 {ticket.item?.location}</span>
                        <span
                          className={`badge badge-${ticket.item?.status?.toLowerCase()}`}
                        >
                          {ticket.item?.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ticket-claimant-section">
                    <h4>Claimant</h4>
                    <p>
                      <strong>{ticket.claimant?.name}</strong>
                    </p>
                    <p>{ticket.claimant?.email}</p>
                    <p className="ticket-date">
                      📅 {formatDate(ticket.createdAt)}
                    </p>
                  </div>

                  <div className="ticket-proof-section">
                    <h4>Proof of Ownership</h4>
                    <p className="proof-text">{ticket.proofDescription}</p>
                    {proofImageUrl && (
                      <a
                        href={proofImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="proof-image-link"
                      >
                        🖼️ View Proof Image
                      </a>
                    )}
                  </div>
                </div>

                <div className="ticket-actions-bar">
                  <span className={`badge ${getStatusBadge(ticket.status)}`}>
                    {ticket.status}
                  </span>

                  {ticket.status === "Pending" && (
                    <div className="action-buttons">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => openReviewModal(ticket)}
                      >
                        ✅ Review Ticket
                      </button>
                    </div>
                  )}

                  {ticket.adminNotes && (
                    <div className="admin-notes-preview">
                      <strong>Notes:</strong> {ticket.adminNotes}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Review Claim"
        size="medium"
      >
        <form onSubmit={handleReview}>
          <div className="review-item-info">
            <h4>{selectedTicket?.item?.name}</h4>
            <p>
              <strong>Claimant:</strong> {selectedTicket?.claimant?.name}
            </p>
            <p>
              <strong>Proof:</strong> {selectedTicket?.proofDescription}
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Decision *</label>
            <div className="decision-options">
              <label
                className={`decision-option ${reviewData.status === "Approved" ? "active approved" : ""}`}
              >
                <input
                  type="radio"
                  name="status"
                  value="Approved"
                  checked={reviewData.status === "Approved"}
                  onChange={(e) =>
                    setReviewData({ ...reviewData, status: e.target.value })
                  }
                  required
                />
                <span className="decision-icon">✅</span>
                <span>Approve</span>
              </label>
              <label
                className={`decision-option ${reviewData.status === "Rejected" ? "active rejected" : ""}`}
              >
                <input
                  type="radio"
                  name="status"
                  value="Rejected"
                  checked={reviewData.status === "Rejected"}
                  onChange={(e) =>
                    setReviewData({ ...reviewData, status: e.target.value })
                  }
                />
                <span className="decision-icon">❌</span>
                <span>Reject</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Admin Notes</label>
            <textarea
              className="form-input form-textarea"
              value={reviewData.adminNotes}
              onChange={(e) =>
                setReviewData({ ...reviewData, adminNotes: e.target.value })
              }
              placeholder="Add notes for the claimant..."
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReviewModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !reviewData.status}
            >
              {submitting ? "Submitting..." : "Submit Decision"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// Admin Items Component
const AdminItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await api.get("/items?limit=100");
      setItems(response.data.data);
    } catch (error) {
      toast.error("Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/items/${id}`);
        setItems(items.filter((item) => item._id !== id));
        toast.success("Item deleted");
      } catch (error) {
        toast.error("Failed to delete item");
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Missing: "badge-missing",
      Found: "badge-found",
      Resolved: "badge-resolved",
    };
    return badges[status] || "badge-missing";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filteredItems =
    filter === "All" ? items : items.filter((item) => item.status === filter);

  if (loading) {
    return <Loading text="Loading items..." />;
  }

  return (
    <div className="admin-section">
      <div className="admin-stats">
        <div className="stat-card" onClick={() => setFilter("All")}>
          <span className="stat-value">{items.length}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card missing" onClick={() => setFilter("Missing")}>
          <span className="stat-value">
            {items.filter((i) => i.status === "Missing").length}
          </span>
          <span className="stat-label">Missing</span>
        </div>
        <div className="stat-card found" onClick={() => setFilter("Found")}>
          <span className="stat-value">
            {items.filter((i) => i.status === "Found").length}
          </span>
          <span className="stat-label">Found</span>
        </div>
        <div
          className="stat-card resolved"
          onClick={() => setFilter("Resolved")}
        >
          <span className="stat-value">
            {items.filter((i) => i.status === "Resolved").length}
          </span>
          <span className="stat-label">Resolved</span>
        </div>
      </div>

      <div className="tabs">
        {["All", "Missing", "Found", "Resolved"].map((tab) => (
          <button
            key={tab}
            className={`tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📦</span>
          <h3 className="empty-state-title">No {filter.toLowerCase()} items</h3>
        </div>
      ) : (
        <div className="admin-items-table">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Location</th>
                <th>Reported By</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div className="item-cell">
                      <strong>{item.name}</strong>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.location.substring(0, 30)}...</td>
                  <td>{item.reportedBy?.name || "Unknown"}</td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link
                        to={`/items/${item._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        👁️
                      </Link>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item._id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
