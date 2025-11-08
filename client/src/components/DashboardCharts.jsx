import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa'];

function DashboardCharts({ stats }) {
  const { t } = useLanguage();
  const barData = [
    { name: t('dashboard.totalLoanAmount'), value: stats.totalLoanAmount },
    { name: t('dashboard.totalCollected'), value: stats.totalCollected },
    { name: t('dashboard.remainingBalance'), value: stats.remainingBalance }
  ];

  const pieData = [
    { name: t('dashboard.totalCollected'), value: stats.totalCollected },
    { name: t('dashboard.remainingBalance'), value: stats.remainingBalance }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* Bar Chart */}
      <div className="bg-white rounded-lg shadow-md border border-blue-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('dashboard.financialOverview')}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              formatter={(value) => `₹${value.toFixed(2)}`}
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '4px' }}
            />
            <Legend />
            <Bar dataKey="value" fill="#1e40af" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-white rounded-lg shadow-md border border-blue-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('dashboard.collectionStatus')}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => `₹${value.toFixed(2)}`}
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '4px' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Cards */}
      <div className="bg-white rounded-lg shadow-md border border-blue-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('dashboard.summary')}</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-md">
            <span className="text-gray-700 font-medium">{t('dashboard.totalLoanAmount')}:</span>
            <span className="text-blue-600 font-bold">₹{stats.totalLoanAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-green-50 rounded-md">
            <span className="text-gray-700 font-medium">{t('dashboard.totalCollected')}:</span>
            <span className="text-green-600 font-bold">₹{stats.totalCollected.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-md">
            <span className="text-gray-700 font-medium">{t('dashboard.remainingBalance')}:</span>
            <span className="text-yellow-600 font-bold">₹{stats.remainingBalance.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardCharts;

