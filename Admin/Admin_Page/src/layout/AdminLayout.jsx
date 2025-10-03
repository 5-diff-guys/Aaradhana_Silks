import React from 'react';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';
import '../styles/AdminLayout.css';
import '../styles/Sidebar.css';

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content-wrapper">
        <Header />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;