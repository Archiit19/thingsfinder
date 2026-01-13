import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import "./MyItems.css";

const MyItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchMyItems();
  }, []);

  const fetchMyItems = async () => {
    try {
      const response = await api.get("/items/my-items");
      setItems(response.data.data);
    } catch (error) {
      toast.error("Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/items/${selectedItem._id}`);
      setItems(items.filter((item) => item._id !== selectedItem._id));
      toast.success("Item deleted successfully");
      setDeleteModalOpen(false);
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  const openDeleteModal = (item) => {
    setSelectedItem(item);
    setDeleteModalOpen(true);
  };

  const getStatusBadge = (status) => {
    const badges = {
      Missing: "badge-missing",
      Found: "badge-found",
      Resolved: "badge-resolved",
    };
    return badges[status] || "badge-missing";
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
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filteredItems =
    filter === "All" ? items : items.filter((item) => item.status === filter);

  if (loading) {
    return <Loading text="Loading your items..." />;
  }

  return (
    <div className="my-items-page">
      <div className="container">
        <div className="page-header-flex">
          <div>
            <h1 className="page-title">My Items</h1>
            <p className="page-subtitle">Manage your reported items</p>
          </div>
          <Link to="/report" className="btn btn-primary">
            + Report New Item
          </Link>
        </div>

        {/* Stats */}
        <div className="my-items-stats">
          <div className="stat-card" onClick={() => setFilter("All")}>
            <span className="stat-value">{items.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div
            className="stat-card missing"
            onClick={() => setFilter("Missing")}
          >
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

        {/* Filter Tabs */}
        <div className="tabs">
          {["All", "Missing", "Found", "Resolved"].map((tab) => (
            <button
              key={tab}
              className={`tab ${filter === tab ? "active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab} (
              {tab === "All"
                ? items.length
                : items.filter((i) => i.status === tab).length}
              )
            </button>
          ))}
        </div>

        {/* Items List */}
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📭</span>
            <h3 className="empty-state-title">No items found</h3>
            <p className="empty-state-text">
              {items.length === 0
                ? "You haven't reported any items yet."
                : `No ${filter.toLowerCase()} items.`}
            </p>
            {items.length === 0 && (
              <Link to="/report" className="btn btn-primary">
                Report Your First Item
              </Link>
            )}
          </div>
        ) : (
          <div className="my-items-list">
            {filteredItems.map((item, index) => {
              const imageUrl = item.photo
                ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${item.photo}`
                : null;

              return (
                <div
                  key={item._id}
                  className="my-item-card"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="my-item-image">
                    {imageUrl ? (
                      <img src={imageUrl} alt={item.name} />
                    ) : (
                      <div className="my-item-placeholder">
                        {getCategoryIcon(item.category)}
                      </div>
                    )}
                  </div>

                  <div className="my-item-content">
                    <div className="my-item-header">
                      <h3 className="my-item-title">{item.name}</h3>
                      <span className={`badge ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <p className="my-item-description">
                      {item.description.length > 100
                        ? `${item.description.substring(0, 100)}...`
                        : item.description}
                    </p>

                    <div className="my-item-meta">
                      <span>📍 {item.location}</span>
                      <span>📅 {formatDate(item.createdAt)}</span>
                    </div>
                  </div>

                  <div className="my-item-actions">
                    <Link
                      to={`/items/${item._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      👁️ View
                    </Link>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => openDeleteModal(item)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Item"
        size="small"
      >
        <div className="delete-confirmation">
          <span className="delete-icon">⚠️</span>
          <p>
            Are you sure you want to delete{" "}
            <strong>{selectedItem?.name}</strong>?
          </p>
          <p className="delete-warning">This action cannot be undone.</p>
        </div>
        <div className="modal-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setDeleteModalOpen(false)}
          >
            Cancel
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete Item
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default MyItems;
