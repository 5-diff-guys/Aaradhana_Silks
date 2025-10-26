import React, { useState } from 'react';
import '../../../styles/ProductManagement.css';

const ProductForm = ({ formState, setFormState, onSubmit, onClose, title, submitText }) => {
  const [selectedSizes, setSelectedSizes] = useState(formState?.availableSizes || []);
  const [imageBase64, setImageBase64] = useState(formState?.images?.front?.data || '');
  const [backImageBase64, setBackImageBase64] = useState(formState?.images?.back?.data || '');
  const [sizesInput, setSizesInput] = useState(formState?.size?.join(',') || '');

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

  if (!formState) return null;

  const handleSizeToggle = (size) => {
    const updatedSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size];
    
    setSelectedSizes(updatedSizes);
    setFormState({ ...formState, availableSizes: updatedSizes });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      // Only base64 string, not Binary
      const base64String = reader.result.split(',')[1];
      setFormState({
        ...formState,
        images: {
          ...formState.images,
          front: {
            data: base64String,
            contentType: file.type
          }
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const handleBackImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      setFormState({
        ...formState,
        images: {
          ...formState.images,
          back: {
            data: base64String,
            contentType: file.type
          },
          front: formState.images?.front
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSizesChange = (e) => {
    setSizesInput(e.target.value);
    setFormState({
      ...formState,
      size: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const productData = {
      ...formState,
      availableSizes: selectedSizes
    };
    onSubmit(productData);
  };

  return (
    <div className="product-form-container">
      <form onSubmit={handleSubmit}>
        <h3 className="card-title">{title}</h3>
        
        {/* Basic Product Info */}
        <div className="form-group">
          <label className="form-label">Product Name</label>
          <input
            className="form-input"
            type="text"
            value={formState.name || ''}
            onChange={e => setFormState({ ...formState, name: e.target.value })}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Price</label>
            <input
              className="form-input"
              type="number"
              step="0.01"
              value={formState.price || ''}
              onChange={e => setFormState({ ...formState, price: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Stock</label>
            <input
              className="form-input"
              type="number"
              value={formState.stock || ''}
              onChange={e => setFormState({ ...formState, stock: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select 
            className="form-input"
            value={formState.category || ''}
            onChange={e => setFormState({ ...formState, category: e.target.value })}
            required
          >
            <option value="">Select Category</option>
            <option value="T-Shirts">T-Shirts</option>
            <option value="Shirts">Shirts</option>
            <option value="Hoodies">Hoodies</option>
            <option value="Accessories">Accessories</option>
          </select>
        </div>

        {/* Size Selection */}
        <div className="form-group">
          <label className="form-label">Available Sizes (comma separated)</label>
          <input
            type="text"
            value={sizesInput}
            onChange={handleSizesChange}
            placeholder="e.g. S,M,L,XL"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={formState.description || ''}
            onChange={e => setFormState({ ...formState, description: e.target.value })}
            rows="4"
          />
        </div>

        {/* Product Image Upload */}
        <div className="form-group">
          <label className="form-label">Product Image (Front)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="form-input"
          />
          {imageBase64 && (
            <img
              src={`data:image/jpeg;base64,${imageBase64}`}
              alt="Preview"
              style={{ width: 80, marginTop: 8 }}
            />
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Product Image (Back)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleBackImageChange}
            className="form-input"
          />
          {backImageBase64 && (
            <img
              src={`data:image/jpeg;base64,${backImageBase64}`}
              alt="Back Preview"
              style={{ width: 80, marginTop: 8 }}
            />
          )}
        </div>

        <div className="modal-actions">
          <button type="submit" className="btn btn-primary">{submitText || 'Save'}</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;