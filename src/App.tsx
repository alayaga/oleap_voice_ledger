/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { INDUSTRIES_DATA, INITIAL_LEDGER_ITEMS } from './data';
import { IndustryScenario, LedgerItem } from './types';

// Importing custom components
import Navbar from './components/Navbar';
import Banner from './components/Banner';
import ScenarioSection from './components/ScenarioSection';
import DemoSection from './components/DemoSection';
import Advantages from './components/Advantages';
import LedgerTable from './components/LedgerTable';
import CustomForm from './components/CustomForm';
import Footer from './components/Footer';

export default function App() {
  // Shared state: Active scenario template
  const [selectedScenario, setSelectedScenario] = useState<IndustryScenario>(INDUSTRIES_DATA[0]);
  
  // Shared state: Live review ledger items database
  const [ledgerItems, setLedgerItems] = useState<LedgerItem[]>(INITIAL_LEDGER_ITEMS);

  // App handlers to sync the playground save with the ledger log table
  const handleAddLedgerItem = (newItem: LedgerItem) => {
    setLedgerItems((prev) => [newItem, ...prev]);
  };

  const handleDeleteLedgerItem = (id: string) => {
    if (confirm('确认废除并物理删除该笔语音台账录入单吗？此操作不可撤销。')) {
      setLedgerItems((prev) => prev.filter(item => item.id !== id));
    }
  };

  const handleUpdateStatus = (id: string, newStatus: '已审核' | '待校验' | '有异常') => {
    setLedgerItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 antialiased font-sans">
      
      {/* 1. Header Navigation */}
      <Navbar />

      <main className="relative">
        {/* 2. Hero banner introduction */}
        <Banner />

        {/* 3. Interactive Scenario catalog */}
        <ScenarioSection 
          onSelectScenario={setSelectedScenario} 
        />

        {/* 4. Interactive microphone playground */}
        <DemoSection 
          selectedScenario={selectedScenario}
          onSelectScenario={setSelectedScenario}
          onAddLedgerItem={handleAddLedgerItem}
        />

        {/* 5. Enterprise core barriers pillars */}
        <Advantages />

        {/* 6. Admin ledger preview table panel */}
        <LedgerTable 
          items={ledgerItems}
          onDeleteItem={handleDeleteLedgerItem}
          onUpdateStatus={handleUpdateStatus}
        />

        {/* 7. Corporate inquiry registration */}
        <CustomForm />
      </main>

      {/* 8. Corporate Footer copyrights */}
      <Footer />

    </div>
  );
}
