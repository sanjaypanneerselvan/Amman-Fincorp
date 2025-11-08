const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const excelHandler = require('./excelHandler');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Handle preflight requests - MUST be before other routes
app.options('/api/clients/:id', (req, res) => {
  console.log('OPTIONS preflight for DELETE /api/clients/:id');
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.sendStatus(200);
});

app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.sendStatus(200);
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Log all requests for debugging
app.use((req, res, next) => {
  console.log(`\n=== Incoming Request ===`);
  console.log(`Method: ${req.method}`);
  console.log(`Path: ${req.path}`);
  console.log(`URL: ${req.url}`);
  console.log(`Original URL: ${req.originalUrl}`);
  console.log(`========================\n`);
  next();
});

// Initialize Excel files
excelHandler.initializeExcelFiles();

// Routes

// Get all clients
app.get('/api/clients', (req, res) => {
  try {
    const clients = excelHandler.getAllClients();
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Add new client
app.post('/api/clients', (req, res) => {
  try {
    const { clientName, phoneNumber, loanAmount } = req.body;
    if (!clientName || !phoneNumber || !loanAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const client = excelHandler.addClient(clientName, phoneNumber, parseFloat(loanAmount));
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update collection
app.post('/api/collections', (req, res) => {
  try {
    const { clientId, collectedAmount } = req.body;
    if (!clientId || !collectedAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const result = excelHandler.updateCollection(clientId, parseFloat(collectedAmount));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Delete client - DELETE method
app.delete('/api/clients/:id', (req, res) => {
  console.log(`\n✅ DELETE route matched!`);
  console.log(`Client ID param: ${req.params.id}`);
  console.log(`Full URL: ${req.url}`);
  console.log(`Path: ${req.path}\n`);
  
  handleDeleteRequest(req, res);
});

// Delete client - POST method (alternative/fallback)
app.post('/api/clients/:id/delete', (req, res) => {
  console.log(`\n✅ POST delete route matched!`);
  console.log(`Client ID param: ${req.params.id}\n`);
  
  handleDeleteRequest(req, res);
});

// Shared delete handler
function handleDeleteRequest(req, res) {
  try {
    const clientId = parseInt(req.params.id);
    if (isNaN(clientId) || clientId <= 0) {
      return res.status(400).json({ error: 'Invalid client ID' });
    }
    
    console.log(`Deleting client ${clientId}...`);
    const result = excelHandler.deleteClient(clientId);
    console.log(`✅ Client ${clientId} deleted successfully\n`);
    res.json(result);
  } catch (error) {
    console.error(`❌ Error deleting client:`, error);
    res.status(500).json({ error: error.message });
  }
}
// Get daily collection report
app.get('/api/reports/daily', (req, res) => {
  try {
    const { date } = req.query;
    const report = excelHandler.getDailyReport(date);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
  try {
    const stats = excelHandler.getDashboardStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Test DELETE endpoint
app.delete('/api/test/:id', (req, res) => {
  console.log('Test DELETE endpoint hit');
  res.json({ message: 'DELETE works', id: req.params.id });
});

// Catch-all for undefined routes - must be last
app.use((req, res) => {
  console.log(`\n⚠️  Route not found:`);
  console.log(`Method: ${req.method}`);
  console.log(`Path: ${req.path}`);
  console.log(`URL: ${req.url}`);
  console.log(`Original URL: ${req.originalUrl}`);
  console.log(`Available routes:`);
  console.log(`  - GET /api/clients`);
  console.log(`  - POST /api/clients`);
  console.log(`  - DELETE /api/clients/:id`);
  console.log(`  - GET /api/reports/daily`);
  console.log(`  - GET /api/dashboard/stats`);
  console.log(`  - GET /api/health`);
  console.log(`  - DELETE /api/test/:id (test endpoint)\n`);
  res.status(404).json({ 
    error: 'Route not found', 
    method: req.method, 
    path: req.path,
    url: req.url,
    availableRoutes: [
      'GET /api/clients',
      'POST /api/clients',
      'DELETE /api/clients/:id',
      'GET /api/reports/daily',
      'GET /api/dashboard/stats',
      'GET /api/health'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  
  // Verify DELETE route is registered
  const hasDeleteRoute = app._router.stack.some((middleware) => {
    return middleware.route && middleware.route.methods.delete && middleware.route.path === '/api/clients/:id';
  });
  
  if (hasDeleteRoute) {
    console.log(`✅ DELETE route registered: DELETE /api/clients/:id`);
    console.log(`✅ POST delete route registered: POST /api/clients/:id/delete`);
  } else {
    console.log(`⚠️  WARNING: DELETE route not found in registered routes!`);
  }
  
  console.log(`\n📋 All registered routes:`);
  app._router.stack.forEach((middleware) => {
    if (middleware.route) {
      const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase()).join(', ');
      console.log(`  - ${methods} ${middleware.route.path}`);
    }
  });
  console.log();
});

