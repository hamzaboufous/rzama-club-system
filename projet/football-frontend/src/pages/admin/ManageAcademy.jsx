import React, { useState, useEffect } from 'react';
import academyService from '../../services/academyService';

const ManageAcademy = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [refusalReason, setRefusalReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await academyService.allRegistrations();
      setRegistrations(response.data || response);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await academyService.accept(id);
      fetchRegistrations();
    } catch (error) {
      console.error('Error accepting registration:', error);
    }
  };

  const handleRefuse = async () => {
    if (!refusalReason.trim()) {
      setError('Please provide a reason for refusal.');
      return;
    }

    try {
      await academyService.refuse(selectedRegistration.id, refusalReason);
      setShowRefuseModal(false);
      setRefusalReason('');
      setSelectedRegistration(null);
      setError('');
      fetchRegistrations();
    } catch (error) {
      setError(error.response?.data?.message || 'Error refusing registration');
      console.error('Error refusing registration:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this registration?')) {
      try {
        await academyService.delete(id);
        fetchRegistrations();
      } catch (error) {
        console.error('Error deleting registration:', error);
      }
    }
  };

  const openRefuseModal = (registration) => {
    setSelectedRegistration(registration);
    setShowRefuseModal(true);
    setRefusalReason('');
    setError('');
  };

  const getStatusBadge = (status) => {
    const styles = {
      'En attente': 'bg-yellow-900 text-yellow-300',
      'Validée': 'bg-green-900 text-green-300',
      'Refusée': 'bg-red-900 text-red-300',
      'Annulée': 'bg-gray-900 text-gray-300'
    };
    return styles[status] || 'bg-gray-900 text-gray-300';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <div className="bg-dark-card border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">Manage Academy Registrations</h1>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-dark-card rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">#</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Child Name</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Position</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Level</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Parent</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {registrations.map((registration, index) => (
                  <tr key={registration.id} className="hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 text-white">{index + 1}</td>
                    <td className="px-6 py-4 text-white">
                      <div>
                        <div className="font-medium">{registration.child_first_name} {registration.child_last_name}</div>
                        <div className="text-sm text-gray-400">Age {registration.child_age}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400">{registration.position_preferred || '-'}</td>
                    <td className="px-6 py-4 text-gray-400">{registration.experience_level}</td>
                    <td className="px-6 py-4 text-gray-400">
                      <div>
                        <div className="font-medium">{registration.user?.name || '-'}</div>
                        <div className="text-sm">{registration.parent_email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(registration.status)}`}>
                        {registration.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {registration.status === 'En attente' && (
                          <>
                            <button
                              onClick={() => handleAccept(registration.id)}
                              className="text-green-400 hover:text-green-300 transition-colors"
                              title="Accept"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button
                              onClick={() => openRefuseModal(registration)}
                              className="text-red-400 hover:text-red-300 transition-colors"
                              title="Refuse"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(registration.id)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {registrations.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No academy registrations found.</p>
          </div>
        )}
      </div>

      {/* Refuse Modal */}
      {showRefuseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-lg p-8 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Refuse Registration</h2>
              <button
                onClick={() => {
                  setShowRefuseModal(false);
                  setRefusalReason('');
                  setSelectedRegistration(null);
                  setError('');
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-300 mb-2">
                <strong>Child:</strong> {selectedRegistration?.child_first_name} {selectedRegistration?.child_last_name}
              </p>
              <p className="text-gray-300 text-sm">
                <strong>Parent:</strong> {selectedRegistration?.user?.name}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-900 border border-red-700 rounded-lg">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={(e) => {
              e.preventDefault();
              handleRefuse();
            }}>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Reason for Refusal</label>
                <textarea
                  value={refusalReason}
                  onChange={(e) => setRefusalReason(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary resize-none"
                  placeholder="Please provide a reason for refusing this registration..."
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowRefuseModal(false);
                    setRefusalReason('');
                    setSelectedRegistration(null);
                    setError('');
                  }}
                  className="flex-1 border border-gray-700 text-gray-300 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Refuse Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAcademy;
