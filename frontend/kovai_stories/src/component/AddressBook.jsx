import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/AddressBook.css'; // ✅ ADD THIS IMPORT

const AddressBook = () => {
  const [addresses, setAddresses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      const response = await fetch(`http://localhost:8089/api/users/${user.id}/addresses`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAddresses(data);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      const url = editingAddress
        ? `http://localhost:8089/api/users/${user.id}/addresses/${editingAddress.id}`
        : `http://localhost:8089/api/users/${user.id}/addresses`;
      
      const method = editingAddress ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        fetchAddresses();
        resetForm();
        alert(editingAddress ? 'Address updated!' : 'Address added!');
      }
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false
    });
    setShowAddForm(false);
    setEditingAddress(null);
  };

  const editAddress = (address) => {
    setFormData(address);
    setEditingAddress(address);
    setShowAddForm(true);
  };

  const deleteAddress = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        
        const response = await fetch(`http://localhost:8089/api/users/${user.id}/addresses/${addressId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          fetchAddresses();
          alert('Address deleted!');
        }
      } catch (error) {
        console.error('Error deleting address:', error);
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="address-book-container">
        <div className="address-header">
          <button onClick={() => navigate('/my-profile')} className="back-btn">
            ← Back to Profile
          </button>
          <h1>📍 My Addresses</h1>
          <button 
            onClick={() => setShowAddForm(true)} 
            className="add-address-btn"
          >
            + Add New Address
          </button>
        </div>

        {/* Address Form */}
        {showAddForm && (
          <div className="address-form-overlay">
            <div className="address-form">
              <div className="form-header">
                <h3>{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
                <button onClick={resetForm} className="close-btn">×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    required
                  />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Phone Number"
                    required
                  />
                </div>
                
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="House No, Building, Street, Area"
                  required
                  rows="3"
                />
                
                <div className="form-row">
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    required
                  />
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    required
                  />
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    placeholder="Pincode"
                    required
                  />
                </div>
                
                <label className="default-checkbox">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleInputChange}
                  />
                  Make this my default address
                </label>
                
                <div className="form-actions">
                  <button type="button" onClick={resetForm} className="cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" className="save-btn">
                    {editingAddress ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Address List */}
        <div className="addresses-list">
          {addresses.length === 0 ? (
            <div className="no-addresses">
              <div className="no-addresses-icon">📍</div>
              <h3>No addresses saved</h3>
              <p>Add an address to get started with faster checkout</p>
            </div>
          ) : (
            addresses.map(address => (
              <div key={address.id} className="address-card">
                {address.isDefault && (
                  <div className="default-badge">Default</div>
                )}
                
                <div className="address-info">
                  <h4>{address.name}</h4>
                  <p>{address.phone}</p>
                  <p>{address.address}</p>
                  <p>{address.city}, {address.state} - {address.pincode}</p>
                </div>
                
                <div className="address-actions">
                  <button 
                    onClick={() => editAddress(address)}
                    className="edit-btn"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => deleteAddress(address.id)}
                    className="delete-btn"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default AddressBook;