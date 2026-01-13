import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ItemCard from '../components/ItemCard';
import Loading from '../components/Loading';
import './Home.css';

const Home = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ Missing: 0, Found: 0, Resolved: 0, total: 0 });

  const filters = ['All', 'Missing', 'Found', 'Resolved'];
  const categories = ['All', 'Electronics', 'Documents', 'Accessories', 'Clothing', 'Keys', 'Bags', 'Other'];

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (activeFilter !== 'All') params.append('status', activeFilter);
      if (category !== 'All') params.append('category', category);
      if (searchQuery) params.append('search', searchQuery);
      params.append('page', currentPage);
      params.append('limit', 12);

      const response = await api.get(`/items?${params.toString()}`);
      setItems(response.data.data);
      setTotalPages(response.data.totalPages);
      setError(null);
    } catch (err) {
      setError('Failed to load items. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeFilter, category, searchQuery, currentPage]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/items/stats/overview');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchItems();
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Lost Something? <span>Find It Here!</span>
            </h1>
            <p className="hero-subtitle">
              Report lost items or help others find their belongings.
              Together, we can reunite people with their missing items.
            </p>
            <div className="hero-actions">
              <Link to="/report" className="btn btn-primary btn-lg">
                📝 Report an Item
              </Link>
              <a href="#browse" className="btn btn-outline btn-lg">
                🔍 Browse Items
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number missing">{stats.Missing}</span>
              <span className="stat-label">Missing</span>
            </div>
            <div className="stat-item">
              <span className="stat-number found">{stats.Found}</span>
              <span className="stat-label">Found</span>
            </div>
            <div className="stat-item">
              <span className="stat-number resolved">{stats.Resolved}</span>
              <span className="stat-label">Resolved</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section id="browse" className="browse-section">
        <div className="container">
          {/* Search and Filters */}
          <div className="search-filter-container">
            <form className="search-form" onSubmit={handleSearch}>
              <div className="search-input-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search for items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="search-btn">Search</button>
              </div>
            </form>

            <div className="filters-row">
              <div className="status-filters">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    className={`filter-btn ${activeFilter === filter ? 'active' : ''} ${filter.toLowerCase()}`}
                    onClick={() => handleFilterChange(filter)}
                  >
                    {filter === 'All' && '📋'}
                    {filter === 'Missing' && '❓'}
                    {filter === 'Found' && '✅'}
                    {filter === 'Resolved' && '🎉'}
                    {filter}
                  </button>
                ))}
              </div>

              <select
                value={category}
                onChange={handleCategoryChange}
                className="category-select"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Items Grid */}
          {loading ? (
            <Loading text="Loading items..." />
          ) : error ? (
            <div className="error-container">
              <p className="error-message">😔 {error}</p>
              <button className="btn btn-primary" onClick={fetchItems}>
                Try Again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📭</span>
              <h3 className="empty-state-title">No items found</h3>
              <p className="empty-state-text">
                {searchQuery || activeFilter !== 'All' || category !== 'All'
                  ? 'Try adjusting your filters or search query.'
                  : 'Be the first to report an item!'}
              </p>
              <Link to="/report" className="btn btn-primary">
                Report an Item
              </Link>
            </div>
          ) : (
            <>
              <div className="items-grid">
                {items.map((item, index) => (
                  <div
                    key={item._id}
                    className="item-card-wrapper"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <ItemCard item={item} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    ← Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
