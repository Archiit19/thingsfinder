import React from "react";
import { Link } from "react-router-dom";
import "./ItemCard.css";

const ItemCard = ({ item }) => {
  const getStatusBadge = (status) => {
    const statusClasses = {
      Missing: "badge-missing",
      Found: "badge-found",
      Resolved: "badge-resolved",
    };
    return statusClasses[status] || "badge-missing";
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

  const imageUrl = item.photo
    ? `${process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5001"}${item.photo}`
    : null;

  return (
    <Link to={`/items/${item._id}`} className="item-card">
      <div className="item-card-image">
        {imageUrl ? (
          <img src={imageUrl} alt={item.name} />
        ) : (
          <div className="item-card-placeholder">
            <span>{getCategoryIcon(item.category)}</span>
          </div>
        )}
        <span className={`item-status-badge ${getStatusBadge(item.status)}`}>
          {item.status}
        </span>
      </div>

      <div className="item-card-content">
        <div className="item-card-header">
          <h3 className="item-card-title">{item.name}</h3>
          <span className="item-category">
            {getCategoryIcon(item.category)} {item.category}
          </span>
        </div>

        <p className="item-card-description">
          {item.description.length > 100
            ? `${item.description.substring(0, 100)}...`
            : item.description}
        </p>

        <div className="item-card-footer">
          <div className="item-location">
            <span className="location-icon">📍</span>
            <span>{item.location}</span>
          </div>
          <span className="item-date">{formatDate(item.createdAt)}</span>
        </div>
      </div>

      <div className="item-card-hover-effect">
        <span>View Details →</span>
      </div>
    </Link>
  );
};

export default ItemCard;
