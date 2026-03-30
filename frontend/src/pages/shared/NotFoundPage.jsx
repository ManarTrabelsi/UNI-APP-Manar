import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertTriangle } from 'react-icons/fi';
import Button from '../../components/ui/Button';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50">
      <div className="text-center">
        <FiAlertTriangle className="w-16 h-16 text-secondary-300 mx-auto mb-4" />
        <h1 className="text-6xl font-bold text-secondary-200 mb-2">404</h1>
        <p className="text-secondary-600 mb-6">Page introuvable</p>
        <Button onClick={() => navigate(-1)}>Retour</Button>
      </div>
    </div>
  );
};

export default NotFoundPage;