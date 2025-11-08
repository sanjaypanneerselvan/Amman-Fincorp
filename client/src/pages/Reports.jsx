import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import jsPDF from 'jspdf';

function Reports({ onLogout }) {
  const { t } = useLanguage();
  const [report, setReport] = useState({ collections: [], total: 0, date: '' });
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchReport(selectedDate);
  }, [selectedDate]);

  const fetchReport = async (date) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/reports/daily?date=${date || selectedDate}`);
      const data = await response.json();
      setReport(data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  // Helper function to format numbers with Indian number system
  const formatCurrency = (amount) => {
    const num = parseFloat(amount) || 0;
    const parts = num.toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `₹${parts.join('.')}`;
  };

  const downloadPDF = async () => {
    // Fetch report data for the selected date
    try {
      const response = await fetch(`/api/reports/daily?date=${selectedDate}`);
      const reportData = await response.json();
      
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Get formatted date for display
      const reportDateObj = new Date(selectedDate);
      const dateStr = reportDateObj.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      // Get current time for generation timestamp
      const today = new Date();
      const timeStr = today.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      let yPos = margin;

      // Header with blue background rectangle
      doc.setFillColor(30, 64, 175); // Blue color
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      // Company name in header
      doc.setTextColor(255, 255, 255); // White text
      doc.setFontSize(24);
      doc.setFont(undefined, 'bold');
      doc.text(t('login.title'), margin, 25);
      
      // Report title in header
      doc.setFontSize(14);
      doc.setFont(undefined, 'normal');
      doc.text(t('reports.title'), margin, 35);
      
      // Reset text color
      doc.setTextColor(0, 0, 0);
      yPos = 50;

      // Report information section
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(t('reports.reportFor') + ' ' + (reportData.date || dateStr), margin, yPos);
      
      yPos += 8;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`${t('reports.date')}: ${dateStr}`, margin, yPos);
      doc.text(`Generated At: ${timeStr}`, margin + 90, yPos);
      
      yPos += 15;

      // Draw separator line
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 10;

      // Define table column positions and widths (properly calculated)
      // Adjusted to fit amounts properly with commas and currency symbol
      const colWidth = {
        serial: 12,
        date: 32,
        name: 60,
        amount: 66  // Increased to fit larger amounts like ₹1,45,199.01
      };
      const colX = {
        serial: margin,
        date: margin + colWidth.serial,
        name: margin + colWidth.serial + colWidth.date,
        amount: margin + colWidth.serial + colWidth.date + colWidth.name
      };
      const rowHeight = 9;
      const headerY = yPos - 5;
      const tableWidth = colWidth.serial + colWidth.date + colWidth.name + colWidth.amount;

      // Table header with background and borders (using exact table width)
      doc.setFillColor(30, 64, 175); // Blue background
      doc.rect(margin, headerY, tableWidth, rowHeight + 2, 'F');
      
      // Draw header border (top)
      doc.setDrawColor(30, 64, 175);
      doc.setLineWidth(0.5);
      doc.line(margin, headerY, margin + tableWidth, headerY);
      
      // Table header text (centered in each column)
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(255, 255, 255); // White text
      doc.text('S.No', colX.serial + colWidth.serial / 2, yPos, { align: 'center' });
      doc.text(t('reports.date'), colX.date + colWidth.date / 2, yPos, { align: 'center' });
      doc.text(t('clients.clientName'), colX.name + colWidth.name / 2, yPos, { align: 'center' });
      doc.text(t('reports.amountCollected'), colX.amount + colWidth.amount / 2, yPos, { align: 'center' });
      
      // Draw vertical borders for header
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.3);
      doc.line(colX.date, headerY, colX.date, headerY + rowHeight + 2);
      doc.line(colX.name, headerY, colX.name, headerY + rowHeight + 2);
      doc.line(colX.amount, headerY, colX.amount, headerY + rowHeight + 2);
      
      yPos = headerY + rowHeight + 2;
      
      // Draw header bottom border
      doc.setDrawColor(30, 64, 175);
      doc.setLineWidth(0.5);
      doc.line(margin, yPos, margin + tableWidth, yPos);
      yPos += 3;

      // Reset text color for table content
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(9);

      // Table rows with proper borders
      let rowNumber = 1;
      let tableStartY = yPos;
      
      reportData.collections.forEach((item) => {
        // Check if we need a new page
        if (yPos > pageHeight - 60) {
          doc.addPage();
          yPos = margin + 20;
          tableStartY = yPos;
          
          // Redraw header on new page
          doc.setFillColor(30, 64, 175);
          doc.rect(margin, yPos - 5, tableWidth, rowHeight + 2, 'F');
          doc.setDrawColor(30, 64, 175);
          doc.line(margin, yPos - 5, margin + tableWidth, yPos - 5);
          
          doc.setFont(undefined, 'bold');
          doc.setFontSize(10);
          doc.setTextColor(255, 255, 255);
          doc.text('S.No', colX.serial + colWidth.serial / 2, yPos, { align: 'center' });
          doc.text(t('reports.date'), colX.date + colWidth.date / 2, yPos, { align: 'center' });
          doc.text(t('clients.clientName'), colX.name + colWidth.name / 2, yPos, { align: 'center' });
          doc.text(t('reports.amountCollected'), colX.amount + colWidth.amount / 2, yPos, { align: 'center' });
          
          doc.setDrawColor(255, 255, 255);
          doc.line(colX.date, yPos - 5, colX.date, yPos + rowHeight - 3);
          doc.line(colX.name, yPos - 5, colX.name, yPos + rowHeight - 3);
          doc.line(colX.amount, yPos - 5, colX.amount, yPos + rowHeight - 3);
          
          yPos += rowHeight + 2;
          doc.setDrawColor(30, 64, 175);
          doc.line(margin, yPos, margin + tableWidth, yPos);
          yPos += 3;
          doc.setTextColor(0, 0, 0);
          doc.setFont(undefined, 'normal');
          doc.setFontSize(9);
        }

        // Alternate row background
        if (rowNumber % 2 === 0) {
          doc.setFillColor(249, 250, 251); // Light gray
          doc.rect(margin, yPos - 4, tableWidth, rowHeight, 'F');
        }

        // Draw cell borders (left, right, top, bottom)
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.2);
        
        // Vertical borders (between columns)
        doc.line(colX.date, yPos - 4, colX.date, yPos + rowHeight - 4);
        doc.line(colX.name, yPos - 4, colX.name, yPos + rowHeight - 4);
        doc.line(colX.amount, yPos - 4, colX.amount, yPos + rowHeight - 4);
        
        // Left and right table borders
        doc.line(margin, yPos - 4, margin, yPos + rowHeight - 4);
        doc.line(colX.amount + colWidth.amount, yPos - 4, colX.amount + colWidth.amount, yPos + rowHeight - 4);
        
        // Horizontal borders (top and bottom of row)
        doc.line(margin, yPos - 4, colX.amount + colWidth.amount, yPos - 4);
        doc.line(margin, yPos + rowHeight - 4, colX.amount + colWidth.amount, yPos + rowHeight - 4);

        // Row content with proper alignment
        doc.setFontSize(9);
        
        // S.No (centered)
        doc.text(rowNumber.toString(), colX.serial + colWidth.serial / 2, yPos + 2, { align: 'center' });
        
        // Date (centered)
        const itemDate = item.date ? new Date(item.date).toLocaleDateString('en-IN') : 'N/A';
        doc.text(itemDate, colX.date + colWidth.date / 2, yPos + 2, { align: 'center' });
        
        // Client name (left aligned with padding)
        const clientName = item.clientName || 'N/A';
        let displayName = clientName;
        if (doc.getTextWidth(clientName) > colWidth.name - 6) {
          displayName = clientName.substring(0, 25) + '...';
        }
        doc.text(displayName, colX.name + 3, yPos + 2);
        
        // Amount (right aligned with proper formatting - ensure it fits in cell)
        const formattedAmount = formatCurrency(item.amount);
        // Check if amount fits, if not reduce font size slightly
        const amountX = colX.amount + colWidth.amount - 3;
        const availableWidth = colWidth.amount - 6; // Leave 3mm padding on each side
        if (doc.getTextWidth(formattedAmount) > availableWidth) {
          doc.setFontSize(8);
          doc.text(formattedAmount, amountX, yPos + 2, { align: 'right' });
          doc.setFontSize(9); // Reset font size
        } else {
          doc.text(formattedAmount, amountX, yPos + 2, { align: 'right' });
        }
        
        yPos += rowHeight;
        rowNumber++;
      });
      
      // Draw final table border (bottom)
      doc.setDrawColor(30, 64, 175);
      doc.setLineWidth(0.5);
      doc.line(margin, yPos - 4, colX.amount + colWidth.amount, yPos - 4);

      // Summary section
      yPos += 10;
      
      // Draw separator line before summary
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 10;

      // Summary box with border
      doc.setDrawColor(30, 64, 175);
      doc.setLineWidth(0.5);
      doc.rect(margin, yPos - 5, contentWidth, 25, 'S');
      
      // Summary background
      doc.setFillColor(240, 248, 255);
      doc.rect(margin, yPos - 5, contentWidth, 25, 'F');
      doc.rect(margin, yPos - 5, contentWidth, 25, 'S');

      // Summary content
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(30, 64, 175);
      doc.text('Summary', margin + 5, yPos + 3);
      
      yPos += 8;
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      
      // Total collections count
      doc.setFont(undefined, 'normal');
      doc.text(`Total Collections: ${reportData.collections.length}`, margin + 5, yPos);
      
      yPos += 7;
      doc.setFont(undefined, 'bold');
      doc.setFontSize(12);
      doc.setTextColor(30, 64, 175);
      const formattedTotal = formatCurrency(reportData.total);
      doc.text(`${t('reports.totalCollected')}:`, margin + 5, yPos);
      doc.text(formattedTotal, pageWidth - margin - 5, yPos, { align: 'right' });

      // Footer
      const footerY = pageHeight - 20;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, footerY, pageWidth - margin, footerY);
      
      doc.setFontSize(8);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(128, 128, 128);
      doc.text(`Generated by ${t('login.title')}`, margin, footerY + 10);
      doc.text(`Page 1 of 1`, pageWidth - margin, footerY + 10, { align: 'right' });

      // Save PDF
      const fileName = `Daily_Collection_Report_${selectedDate}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert(t('reports.pdfError'));
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-blue-600">
              {t('reports.title')}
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
                to="/clients"
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                {t('navigation.clients')}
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
        <div className="bg-white rounded-lg shadow-md border border-blue-100 p-6">
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {report.date ? `${t('reports.reportFor')} ${report.date}` : t('reports.todaysReport')}
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('reports.selectDate')}:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <button
              onClick={downloadPDF}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md transition duration-200 shadow-md"
            >
              {t('reports.downloadPDF')}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-600">{t('common.loading')}</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        {t('reports.date')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        {t('clients.clientName')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">
                        {t('reports.amountCollected')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {report.collections.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="px-6 py-4 text-center text-gray-500">
                          {t('reports.noCollections')}
                        </td>
                      </tr>
                    ) : (
                      report.collections.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.date ? new Date(item.date).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.clientName || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{item.amount.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-800">
                    {t('reports.totalCollected')}:
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    ₹{report.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Reports;

