import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ClientTable from '../components/ClientTable';
import AddClientModal from '../components/AddClientModal';

function Clients({ onLogout }) {
  const { t } = useLanguage();
  const [clients, setClients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients');
      const data = await response.json();
      setClients(data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClient = async (clientData) => {
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      if (response.ok) {
        await fetchClients();
        setShowAddModal(false);
      }
    } catch (error) {
      console.error('Error adding client:', error);
    }
  };

  const handleCollectionUpdate = async (clientId, collectedAmount) => {
    try {
      const response = await fetch('/api/collections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientId, collectedAmount }),
      });

      if (response.ok) {
        await fetchClients();
      }
    } catch (error) {
      console.error('Error updating collection:', error);
    }
  };

  const handleDeleteClient = async (clientId) => {
    try {
      // Try DELETE method first
      let apiUrl = `http://localhost:5000/api/clients/${clientId}`;
      console.log(`Attempting to delete client ${clientId} at ${apiUrl}`);
      
      let response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });
      
      // If DELETE fails, try POST method as fallback
      if (response.status === 404) {
        console.warn('DELETE method failed, trying POST method...');
        apiUrl = `http://localhost:5000/api/clients/${clientId}/delete`;
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          mode: 'cors',
        });
      }
      
      console.log(`Delete response status: ${response.status}`);

      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = t('clients.deleteError');
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON (like HTML 404 page), use status text
          errorMessage = `Error ${response.status}: ${response.statusText || t('clients.deleteError')}`;
        }
        alert(errorMessage);
        return;
      }

      // Parse JSON response
      const result = await response.json();

      if (result.success) {
        await fetchClients();
        // Optionally refresh dashboard stats
        // You could add a callback here if needed
      } else {
        alert(result.error || t('clients.deleteError'));
      }
    } catch (error) {
      console.error('Error deleting client:', error);
      if (error instanceof SyntaxError) {
        alert('Server error: Unable to connect to backend. Please ensure the server is running.');
      } else {
        alert(t('clients.deleteError'));
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-blue-600">
              {t('clients.title')}
            </h1>
            <div className="flex gap-4 items-center">
              <LanguageSwitcher />
              <Link
                to="/"
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                {t('navigation.dashboard')}
              </Link>
              <Link
                to="/reports"
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                {t('navigation.reports')}
              </Link>
              <button
                onClick={onLogout}
                className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium"
              >
                {t('common.logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Add Client Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md transition duration-200 shadow-md"
          >
            {t('clients.addClient')}
          </button>
        </div>

        {/* Client Table */}
        {loading ? (
          <div className="text-center py-8 text-gray-600">{t('common.loading')}</div>
        ) : (
          <ClientTable
            clients={clients}
            onCollectionUpdate={handleCollectionUpdate}
            onDeleteClient={handleDeleteClient}
          />
        )}

        {/* Add Client Modal */}
        {showAddModal && (
          <AddClientModal
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddClient}
          />
        )}
      </main>
    </div>
  );
}

export default Clients;

