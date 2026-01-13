import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import Modal from "../components/Modal";
import Loading from "../components/Loading";
import "./ItemDetail.css";

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimData, setClaimData] = useState({
    proofDescription: "",
    proofImage: null,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      const response = await api.get(`/items/${id}`);
      setItem(response.data.data);
    } catch (error) {
      toast.error("Item not found");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("itemId", id);
      formData.append("proofDescription", claimData.proofDescription);
      if (claimData.proofImage) {
        formData.append("proofImage", claimData.proofImage);
      }

      await api.post("/tickets", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Claim submitted successfully! An admin will review it.");
      setClaimModalOpen(false);
      setClaimData({ proofDescription: "", proofImage: null });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit claim");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Missing: { class: "badge-missing", icon: "❓" },
      Found: { class: "badge-found", icon: "✅" },
      Resolved: { class: "badge-resolved", icon: "🎉" },
    };
    return badges[status] || badges["Missing"];
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Electronics: "📱",
      Documents: "📄",
      Accessories: "👜",
      Clothing: "👕",
      Keys: "🔑",
      Bags: "🎒",
      Other: "📦",
    };
    return icons[category] || "📦";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return <Loading text="Loading item details..." />;
  }

  if (!item) {
    return (
      <div className="container">
        <div className="empty-state">
          <span className="empty-state-icon">😔</span>
          <h3 className="empty-state-title">Item not found</h3>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = item.photo
    ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${item.photo}`
    : null;

  const statusBadge = getStatusBadge(item.status);
  const isOwner = user && item.reportedBy?._id === user._id;

  return (
    <div className="item-detail-page">
      <div className="container">
        <Link to="/" className="back-link">
          ← Back to all items
        </Link>

        <div className="item-detail-card">
          <div className="item-detail-grid">
            {/* Image Section */}
            <div className="item-image-section">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={item.name}
                  className="item-detail-image"
                />
              ) : (
                <div className="item-detail-placeholder">
                  <span>{getCategoryIcon(item.category)}</span>
                </div>
              )}
              <span className={`detail-status-badge ${statusBadge.class}`}>
                {statusBadge.icon} {item.status}
              </span>
            </div>

            {/* Info Section */}
            <div className="item-info-section">
              <div className="item-header">
                <h1 className="item-title">{item.name}</h1>
                <span className="item-category-badge">
                  {getCategoryIcon(item.category)} {item.category}
                </span>
              </div>

              <div className="item-meta">
                <div className="meta-item">
                  <span className="meta-icon">📍</span>
                  <div>
                    <span className="meta-label">Location</span>
                    <span className="meta-value">{item.location}</span>
                  </div>
                </div>
                <div className="meta-item">
                  <span className="meta-icon">📅</span>
                  <div>
                    <span className="meta-label">Reported on</span>
                    <span className="meta-value">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="meta-item">
                  <span className="meta-icon">👤</span>
                  <div>
                    <span className="meta-label">Reported by</span>
                    <span className="meta-value">
                      {item.reportedBy?.name || "Unknown"}
                    </span>
                  </div>
                </div>
                {item.contactInfo && (
                  <div className="meta-item">
                    <span className="meta-icon">📞</span>
                    <div>
                      <span className="meta-label">Contact</span>
                      <span className="meta-value">{item.contactInfo}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="item-description">
                <h3>Description</h3>
                <p>{item.description}</p>
              </div>

              {item.status === "Resolved" && item.resolvedAt && (
                <div className="resolved-info">
                  <span className="resolved-icon">🎉</span>
                  <div>
                    <strong>This item has been resolved!</strong>
                    <p>Resolved on {formatDate(item.resolvedAt)}</p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="item-actions">
                {user && !isOwner && item.status !== "Resolved" && (
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => setClaimModalOpen(true)}
                  >
                    🙋 Claim This Item
                  </button>
                )}
                {isOwner && (
                  <Link to={`/my-items`} className="btn btn-secondary btn-lg">
                    ✏️ Manage My Items
                  </Link>
                )}
                {!user && item.status !== "Resolved" && (
                  <Link to="/login" className="btn btn-primary btn-lg">
                    🔐 Login to Claim
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Claim Modal */}
      <Modal
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        title="Claim This Item"
        size="large"
      >
        <form onSubmit={handleClaimSubmit}>
          <div className="claim-info">
            <p>
              📌 Please provide proof that this item belongs to you. An admin
              will review your claim.
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Proof of Ownership *</label>
            <textarea
              className="form-input form-textarea"
              value={claimData.proofDescription}
              onChange={(e) =>
                setClaimData({ ...claimData, proofDescription: e.target.value })
              }
              placeholder="Describe how you can prove this item is yours. Include specific details like serial numbers, unique marks, contents, etc."
              required
              rows={5}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Upload Proof Image (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setClaimData({ ...claimData, proofImage: e.target.files[0] })
              }
              className="form-input"
            />
            <small className="form-hint">
              Upload a photo that proves ownership (receipt, photo with item,
              etc.)
            </small>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setClaimModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Claim"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ItemDetail;
