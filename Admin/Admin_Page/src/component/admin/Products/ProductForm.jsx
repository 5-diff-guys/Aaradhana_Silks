import React from 'react';

const ProductForm = ({ formState, setFormState, onSubmit, onClose, title, submitText }) => {
  if (!formState) return null;

  return (
    <form onSubmit={onSubmit}>
      <h3 className="card-title">{title}</h3>
      <div className="form-group">
        <label className="form-label">Product Name</label>
        <input
          className="form-input"
          type="text"
          value={formState.name}
          onChange={e => setFormState({ ...formState, name: e.target.value })}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">Price</label>
        <input
          className="form-input"
          type="number"
          value={formState.price}
          onChange={e => setFormState({ ...formState, price: e.target.value })}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">Stock</label>
        <input
          className="form-input"
          type="number"
          value={formState.stock}
          onChange={e => setFormState({ ...formState, stock: e.target.value })}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">Category</label>
        <input
          className="form-input"
          type="text"
          value={formState.category}
          onChange={e => setFormState({ ...formState, category: e.target.value })}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          value={formState.description}
          onChange={e => setFormState({ ...formState, description: e.target.value })}
        />
      </div>
      <div className="modal-actions">
        <button type="submit" className="btn btn-primary">{submitText || 'Save'}</button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
};

export default ProductForm;