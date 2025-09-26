import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/common/Layout';
import { POSInterface } from './components/POS/POSInterface';
import { Dashboard } from './components/Dashboard/Dashboard';
import { InventoryManagement } from './components/Inventory/InventoryManagement';
import { PhoneScannerPage } from './pages/PhoneScannerPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/phone-scanner" element={<PhoneScannerPage />} />
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<POSInterface />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/inventory" element={<InventoryManagement />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}

export default App;