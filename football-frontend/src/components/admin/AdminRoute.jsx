import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';

const AdminProtectedRoute = () => {
  const location = useLocation();
  const token = localStorage.getItem('token');

  if (!token) {
    // Redirect to main login if not authenticated
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default AdminProtectedRoute;
