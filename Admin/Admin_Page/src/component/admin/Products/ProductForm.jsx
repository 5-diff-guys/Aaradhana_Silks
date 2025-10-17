import React, { useState } from 'react';
import '../../../styles/ProductManagement.css';

const ProductForm = ({ formState, setFormState, onSubmit, onClose, title, submitText }) => {
  const [colorInput, setColorInput] = useState({ name: '', code: '#000000', image: '' });
  const [selectedSizes, setSelectedSizes] = useState(formState?.availableSizes || []);
  const [colors, setColors] = useState(formState?.availableColors || []);

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

  if (!formState) return null;

  const handleSizeToggle = (size) => {
    const updatedSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size];
    
    setSelectedSizes(updatedSizes);
    setFormState({ ...formState, availableSizes: updatedSizes });
  };

  const handleAddColor = () => {
    if (colorInput.name && colorInput.code && colorInput.image) {
      const newColor = {
        colorName: colorInput.name,
        colorCode: colorInput.code,
        imageUrl: colorInput.image
      };
      const updatedColors = [...colors, newColor];
      setColors(updatedColors);
      setFormState({ ...formState, availableColors: updatedColors });
      setColorInput({ name: '', code: '#000000', image: '' });
    }
  };

  const handleRemoveColor = (index) => {
    const updatedColors = colors.filter((_, i) => i !== index);
    setColors(updatedColors);
    setFormState({ ...formState, availableColors: updatedColors });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const productData = {
      ...formState,
      availableSizes: selectedSizes,
      availableColors: colors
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
          <label className="form-label">Available Sizes</label>
          <div className="size-selector">
            {availableSizes.map(size => (
              <button
                key={size}
                type="button"
                className={`size-btn ${selectedSizes.includes(size) ? 'selected' : ''}`}
                onClick={() => handleSizeToggle(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Color Variants */}
        <div className="form-group">
          <label className="form-label">Color Variants</label>
          
          {/* Add New Color */}
          <div className="color-input-section">
            <div className="color-input-row">
              <input
                type="text"
                placeholder="Color name (e.g., Navy Blue)"
                value={colorInput.name}
                onChange={e => setColorInput({ ...colorInput, name: e.target.value })}
                className="form-input"
              />
              <input
                type="color"
                value={colorInput.code}
                onChange={e => setColorInput({ ...colorInput, code: e.target.value })}
                className="color-picker"
              />
              <input
                type="url"
                placeholder="Image URL for this color"
                value={colorInput.image}
                onChange={e => setColorInput({ ...colorInput, image: e.target.value })}
                className="form-input"
              />
              <button
                type="button"
                onClick={handleAddColor}
                className="btn btn-secondary add-color-btn"
              >
                Add Color
              </button>
            </div>
          </div>

          {/* Display Added Colors */}
          <div className="colors-list">
            {colors.map((color, index) => (
              <div key={index} className="color-item">
                <div className="color-preview">
                  <div 
                    className="color-swatch" 
                    style={{ backgroundColor: color.colorCode }}
                  ></div>
                  <span className="color-name">{color.colorName}</span>
                </div>
                <img 
                  src={color.imageUrl} 
                  alt={color.colorName}
                  className="color-image-preview"
                  onError={(e) => e.target.style.display = 'none'}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveColor(index)}
                  className="btn btn-danger remove-color-btn"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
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

        <div className="modal-actions">
          <button type="submit" className="btn btn-primary">{submitText || 'Save'}</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;