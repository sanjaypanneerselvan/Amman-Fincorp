import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function ClientTable({ clients, onCollectionUpdate, onDeleteClient }) {
  const { t } = useLanguage();
  const [collectionInputs, setCollectionInputs] = useState({});

  const handleInputChange = (clientId, value) => {
    setCollectionInputs({
      ...collectionInputs,
      [clientId]: value
    });
  };

  const handleSubmit = (clientId, currentBalance) => {
    const amount = parseFloat(collectionInputs[clientId]);
    if (amount && amount > 0 && amount <= currentBalance) {
      onCollectionUpdate(clientId, amount);
      setCollectionInputs({
        ...collectionInputs,
        [clientId]: ''
      });
    } else {
      alert(t('clients.invalidAmount'));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-blue-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.clientName')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.phoneNumber')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.loanAmount')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.collectedAmount')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.balanceAmount')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('clients.action')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                {t('common.delete')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {clients.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                  {t('clients.noClients')}
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {client.clientName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {client.phoneNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{client.loanAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{client.collectedAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    ₹{client.balance.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max={client.balance}
                        step="0.01"
                        value={collectionInputs[client.id] || ''}
                        onChange={(e) => handleInputChange(client.id, e.target.value)}
                        placeholder={t('clients.amount')}
                        className="w-24 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                      <button
                        onClick={() => handleSubmit(client.id, client.balance)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1 px-3 rounded-md transition duration-200"
                        disabled={!collectionInputs[client.id] || parseFloat(collectionInputs[client.id]) <= 0}
                      >
                        {t('clients.collect')}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => {
                        if (window.confirm(t('clients.deleteConfirm'))) {
                          onDeleteClient(client.id);
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-1 px-3 rounded-md transition duration-200"
                      title={t('clients.deleteClient')}
                    >
                      {t('common.delete')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ClientTable;

