import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import DashboardCharts from '../components/DashboardCharts';

function Dashboard({ onLogout }) {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalLoanAmount: 0,
    totalCollected: 0,
    remainingBalance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-blue-600">
              {t('dashboard.title')}
            </h1>
            <div className="flex gap-4 items-center">
              <LanguageSwitcher />
              <Link
                to="/clients"
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                {t('navigation.clients')}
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
        {loading ? (
          <div className="text-center py-8 text-gray-600">{t('common.loading')}</div>
        ) : (
          <DashboardCharts stats={stats} />
        )}
      </main>
    </div>
  );
}

export default Dashboard;

