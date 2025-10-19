import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export const MainLayout = ({ 
  children, 
  title = 'Dashboard', 
  showSearch = true,
  showFooter = true 
}) => {
  // State untuk control sidebar di mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sample projects data - nanti ganti dengan data dari Supabase
  const projects = [
    { id: 1, name: 'E-commerce API' },
    { id: 2, name: 'Payment Gateway' },
    { id: 3, name: 'User Authentication' },
    { id: 4, name: 'Notification Service' },
    { id: 5, name: 'Analytics Dashboard' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Component */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        projects={projects}
        activeProject={1}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopBar Component */}
        <TopBar 
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
          showSearch={showSearch}
        />

        {/* Page Content - ini tempat konten halaman ditampilkan */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>

        {/* Footer (Optional) */}
        {showFooter && (
          <footer className="bg-white border-t border-gray-200 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600">
              <div>
                © 2024 API Docs Generator. All rights reserved.
              </div>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <a href="#" className="hover:text-blue-600">Documentation</a>
                <a href="#" className="hover:text-blue-600">Support</a>
                <a href="#" className="hover:text-blue-600">Privacy</a>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};