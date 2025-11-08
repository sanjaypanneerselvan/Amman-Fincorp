const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const CLIENTS_FILE = path.join(__dirname, 'clients.xlsx');
const COLLECTIONS_FILE = path.join(__dirname, 'collections.xlsx');

// Initialize Excel files if they don't exist
function initializeExcelFiles() {
  // Initialize clients file
  if (!fs.existsSync(CLIENTS_FILE)) {
    const clientsData = [
      ['ID', 'Client Name', 'Phone Number', 'Loan Amount', 'Collected Amount', 'Balance']
    ];
    const clientsWB = XLSX.utils.book_new();
    const clientsWS = XLSX.utils.aoa_to_sheet(clientsData);
    XLSX.utils.book_append_sheet(clientsWB, clientsWS, 'Clients');
    XLSX.writeFile(clientsWB, CLIENTS_FILE);
  }

  // Initialize collections file
  if (!fs.existsSync(COLLECTIONS_FILE)) {
    const collectionsData = [
      ['Date', 'Client ID', 'Client Name', 'Amount Collected']
    ];
    const collectionsWB = XLSX.utils.book_new();
    const collectionsWS = XLSX.utils.aoa_to_sheet(collectionsData);
    XLSX.utils.book_append_sheet(collectionsWB, collectionsWS, 'Collections');
    XLSX.writeFile(collectionsWB, COLLECTIONS_FILE);
  }
}

// Get all clients
function getAllClients() {
  if (!fs.existsSync(CLIENTS_FILE)) {
    return [];
  }
  
  const workbook = XLSX.readFile(CLIENTS_FILE);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  // Skip header row
  const clients = data.slice(1).map((row, index) => ({
    id: row[0] || index + 1,
    clientName: row[1] || '',
    phoneNumber: row[2] || '',
    loanAmount: parseFloat(row[3]) || 0,
    collectedAmount: parseFloat(row[4]) || 0,
    balance: parseFloat(row[5]) || (parseFloat(row[3]) || 0)
  })).filter(client => client.clientName);
  
  return clients;
}

// Add new client
function addClient(clientName, phoneNumber, loanAmount) {
  const clients = getAllClients();
  const newId = clients.length > 0 ? Math.max(...clients.map(c => c.id)) + 1 : 1;
  
  const newClient = {
    id: newId,
    clientName,
    phoneNumber,
    loanAmount,
    collectedAmount: 0,
    balance: loanAmount
  };
  
  // Read existing data
  const workbook = XLSX.readFile(CLIENTS_FILE);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  // Add new row
  data.push([newId, clientName, phoneNumber, loanAmount, 0, loanAmount]);
  
  // Write back to file
  const newWorkbook = XLSX.utils.book_new();
  const newWorksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, 'Clients');
  XLSX.writeFile(newWorkbook, CLIENTS_FILE);
  
  return newClient;
}

// Update collection
function updateCollection(clientId, collectedAmount) {
  // Get all clients
  const clients = getAllClients();
  const client = clients.find(c => c.id === clientId);
  
  if (!client) {
    throw new Error('Client not found');
  }
  
  // Update client's collected amount and balance
  const newCollectedAmount = (client.collectedAmount || 0) + collectedAmount;
  const newBalance = client.loanAmount - newCollectedAmount;
  
  // Read clients file
  const workbook = XLSX.readFile(CLIENTS_FILE);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  // Update client row
  const clientIndex = data.findIndex(row => row[0] === clientId);
  if (clientIndex !== -1) {
    data[clientIndex][4] = newCollectedAmount;
    data[clientIndex][5] = newBalance;
  }
  
  // Write back to file
  const newWorkbook = XLSX.utils.book_new();
  const newWorksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, 'Clients');
  XLSX.writeFile(newWorkbook, CLIENTS_FILE);
  
  // Log collection to daily report
  const today = new Date().toISOString().split('T')[0];
  logCollection(today, clientId, client.clientName, collectedAmount);
  
  return {
    id: client.id,
    collectedAmount: newCollectedAmount,
    balance: newBalance
  };
}

// Log collection to daily report
function logCollection(date, clientId, clientName, amount) {
  // Read collections file
  let data = [];
  if (fs.existsSync(COLLECTIONS_FILE)) {
    const workbook = XLSX.readFile(COLLECTIONS_FILE);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  } else {
    data = [['Date', 'Client ID', 'Client Name', 'Amount Collected']];
  }
  
  // Add new collection entry
  data.push([date, clientId, clientName, amount]);
  
  // Write back to file
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Collections');
  XLSX.writeFile(workbook, COLLECTIONS_FILE);
}

// Get daily report
function getDailyReport(date) {
  if (!date) {
    date = new Date().toISOString().split('T')[0];
  }
  
  if (!fs.existsSync(COLLECTIONS_FILE)) {
    return { date, collections: [], total: 0 };
  }
  
  const workbook = XLSX.readFile(COLLECTIONS_FILE);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  // Filter by date and skip header
  const collections = data.slice(1)
    .filter(row => {
      const rowDate = row[0];
      if (typeof rowDate === 'string') {
        return rowDate.startsWith(date);
      }
      if (rowDate instanceof Date) {
        return rowDate.toISOString().split('T')[0] === date;
      }
      return false;
    })
    .map(row => ({
      date: row[0],
      clientId: row[1],
      clientName: row[2] || '',
      amount: parseFloat(row[3]) || 0
    }));
  
  const total = collections.reduce((sum, item) => sum + item.amount, 0);
  
  return { date, collections, total };
}

// Delete client
function deleteClient(clientId) {
  // Ensure clientId is a number
  const idToDelete = parseInt(clientId);
  if (isNaN(idToDelete)) {
    throw new Error('Invalid client ID');
  }
  
  // Read clients file
  if (!fs.existsSync(CLIENTS_FILE)) {
    throw new Error('Clients file not found');
  }
  
  const workbook = XLSX.readFile(CLIENTS_FILE);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  // Ensure we have data and header
  if (!data || data.length === 0) {
    throw new Error('No data found in clients file');
  }
  
  // Find and remove client row - compare both as numbers to handle type mismatches
  const clientIndex = data.findIndex((row, index) => {
    // Skip header row (index 0)
    if (index === 0) return false;
    // Compare IDs - handle both string and number types
    const rowId = parseInt(row[0]);
    return !isNaN(rowId) && rowId === idToDelete;
  });
  
  if (clientIndex === -1) {
    throw new Error(`Client with ID ${idToDelete} not found`);
  }
  
  // Remove the client row
  data.splice(clientIndex, 1);
  
  // Write back to file
  const newWorkbook = XLSX.utils.book_new();
  const newWorksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, 'Clients');
  XLSX.writeFile(newWorkbook, CLIENTS_FILE);
  
  return { success: true, deletedId: idToDelete };
}

// Get dashboard statistics
function getDashboardStats() {
  const clients = getAllClients();
  
  const totalLoanAmount = clients.reduce((sum, client) => sum + (client.loanAmount || 0), 0);
  const totalCollected = clients.reduce((sum, client) => sum + (client.collectedAmount || 0), 0);
  const remainingBalance = clients.reduce((sum, client) => sum + (client.balance || 0), 0);
  
  return {
    totalLoanAmount,
    totalCollected,
    remainingBalance
  };
}

module.exports = {
  initializeExcelFiles,
  getAllClients,
  addClient,
  updateCollection,
  deleteClient,
  getDailyReport,
  getDashboardStats
};

