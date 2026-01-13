import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import './ReportItem.css';

const ReportItem = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    status: 'Missing',
    category: 'Other',
    contactInfo: ''
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const categories = [
    { value: 'Electronics', icon: '📱' },
    { value: 'Documents', icon: '📄' },
    { value: 'Accessories', icon: '👜' },
    { value: 'Clothing', icon: '👕' },
    { value: 'Keys', icon: '🔑' },
    { value: 'Bags', icon: '🎒' },
    { value: 'Other', icon: '📦' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });
      if (photo) {
        submitData.append('photo', photo);
      }

      await api.post('/items', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Item reported successfully! 🎉');
      navigate('/my-items');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page">
      <div className="container">
        <div className="report-header">
          <h1 className="page-title">Report an Item</h1>
          <p className="page-subtitle">Help others find what they're looking for</p>
        </div>

        <div className="report-card">
          <form onSubmit={handleSubmit}>
            {/* Status Selection */}
            <div className="status-selection">
              <label className="form-label">What are you reporting?</label>
              <div className="status-options">
                <label className={`status-option ${formData.status === 'Missing' ? 'active missing' : ''}`}>
                  <input
                    type="radio"
                    name="status"
                    value="Missing"
                    checked={formData.status === 'Missing'}
                    onChange={handleChange}
                  />
                  <span className="status-icon">❓</span>
                  <span className="status-text">Missing Item</span>
                  <span className="status-desc">I lost something</span>
                </label>
                <label className={`status-option ${formData.status === 'Found' ? 'active found' : ''}`}>
                  <input
                    type="radio"
                    name="status"
                    value="Found"
                    checked={formData.status === 'Found'}
                    onChange={handleChange}
                  />
                  <span className="status-icon">✅</span>
                  <span className="status-text">Found Item</span>
                  <span className="status-desc">I found something</span>
                </label>
              </div>
            </div>

            <div className="form-grid">
              {/* Item Name */}
              <div className="form-group">
                <label className="form-label">Item Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., Black Leather Wallet"
                  required
                  maxLength={100}
                />
              </div>

              {/* Category */}
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="form-input form-select"
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="form-input"
                placeholder="Where was the item lost/found? e.g., Central Park, near the fountain"
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-input form-textarea"
                placeholder="Provide detailed description including color, brand, distinguishing features, contents, etc."
                required
                rows={4}
                maxLength={1000}
              />
              <span className="char-count">{formData.description.length}/1000</span>
            </div>

            {/* Contact Info */}
            <div className="form-group">
              <label className="form-label">Contact Information (Optional)</label>
              <input
                type="text"
                name="contactInfo"
                value={formData.contactInfo}
                onChange={handleChange}
                className="form-input"
                placeholder="How can someone reach you? (email, phone, etc.)"
              />
            </div>

            {/* Photo Upload */}
            <div className="form-group">
              <label className="form-label">Photo (Optional)</label>
              <div className="photo-upload">
                {photoPreview ? (
                  <div className="photo-preview">
                    <img src={photoPreview} alt="Preview" />
                    <button type="button" className="remove-photo" onClick={removePhoto}>
                      ✕
                    </button>
                  </div>
                ) : (
                  <label className="upload-area">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      hidden
                    />
                    <span className="upload-icon">📷</span>
                    <span className="upload-text">Click to upload a photo</span>
                    <span className="upload-hint">Max file size: 5MB</span>
                  </label>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner spinner-sm"></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    📝 Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportItem;
