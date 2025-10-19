import React, { useState } from 'react';
import { 
  Menu, X, Home, FileText, Upload, Settings, LogOut, User, 
  ChevronRight, Plus, Folder, Clock, Book
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose, projects = [], activeProject = null }) => {
  const [expandedSections, setExpandedSections] = useState({
    projects: true,
    recent: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Menu items untuk navigasi
  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/', badge: null },
    { icon: FileText, label: 'Documentation', path: '/docs', badge: null },
    { icon: Upload, label: 'Import API', path: '/import', badge: 'New' },
    { icon: Settings, label: 'Settings', path: '/settings', badge: null },
  ];

  // Recent projects (nanti bisa diambil dari API/Supabase)
  const recentProjects = [
    { id: 1, name: 'E-commerce API', updated: '2 hours ago' },
    { id: 2, name: 'Payment Gateway', updated: '1 day ago' },
    { id: 3, name: 'User Service', updated: '3 days ago' },
  ];

  return (
    <>
      {/* Mobile Overlay - muncul kalau sidebar dibuka di mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo & Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-400 rounded-lg flex items-center justify-center">
              <Book className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">API Docs</div>
              <div className="text-xs text-gray-500">Generator</div>
            </div>
          </div>
          {/* Close button - hanya muncul di mobile */}
          <button 
            onClick={onClose}
            className="lg:hidden p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-3">
          {/* Main Menu Items */}
          <div className="space-y-1 mb-6">
            {menuItems.map((item, index) => (
              <a
                key={index}
                href={item.path}
                className="flex items-center justify-between px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <item.icon className="w-5 h-5 text-gray-500 group-hover:text-blue-600" />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-600 rounded">
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </div>

          {/* Projects Section */}
          <div className="mb-4">
            <button
              onClick={() => toggleSection('projects')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-gray-500 uppercase hover:text-gray-700"
            >
              <span>Projects</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${expandedSections.projects ? 'rotate-90' : ''}`} />
            </button>
            
            {expandedSections.projects && (
              <div className="mt-2 space-y-1">
                {/* Button untuk buat project baru */}
                <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100 border-2 border-dashed border-gray-300 hover:border-blue-400">
                  <Plus className="w-4 h-4 mr-2" />
                  New Project
                </button>
                
                {/* List Projects */}
                {projects.slice(0, 5).map((project, index) => (
                  <a
                    key={index}
                    href={`/project/${project.id}`}
                    className={`flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-100 ${
                      activeProject === project.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <Folder className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="truncate">{project.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Recent Section */}
          <div className="mb-4">
            <button
              onClick={() => toggleSection('recent')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-gray-500 uppercase hover:text-gray-700"
            >
              <span>Recent</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${expandedSections.recent ? 'rotate-90' : ''}`} />
            </button>
            
            {expandedSections.recent && (
              <div className="mt-2 space-y-1">
                {recentProjects.map((project) => (
                  <a
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="flex items-start px-3 py-2 text-sm rounded-lg hover:bg-gray-100 text-gray-700"
                  >
                    <Clock className="w-4 h-4 mr-2 mt-0.5 text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium">{project.name}</div>
                      <div className="text-xs text-gray-500">{project.updated}</div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* User Profile at Bottom */}
        <div className="border-t border-gray-200 p-3">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">John Doe</div>
              <div className="text-xs text-gray-500 truncate">john@example.com</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};