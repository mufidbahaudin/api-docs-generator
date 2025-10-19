import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Edit, Trash2, ExternalLink, Settings, Share2, 
  Code, Book, FileText, Globe, Lock, Loader2, AlertCircle,
  Copy, Check, Eye, Clock, Users, Activity, ChevronRight,
  Home, BarChart3
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { supabase } from '../services/supabase';
import { SkeletonProjectDetail } from '../components/Skeleton'; // STEP 1: Import ditambahkan

// ============ STAT CARD ============
const StatCard = ({ icon: Icon, label, value, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

// ============ ENDPOINT CARD ============
const EndpointCard = ({ endpoint, onClick }) => {
  const methodColors = {
    GET: 'bg-blue-500',
    POST: 'bg-green-500',
    PUT: 'bg-orange-500',
    PATCH: 'bg-purple-500',
    DELETE: 'bg-red-500',
  };

  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all text-left group"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-3 flex-1">
          <span className={`${methodColors[endpoint.method]} text-white px-3 py-1 rounded-md text-xs font-bold`}>
            {endpoint.method}
          </span>
          <code className="text-sm font-mono text-gray-900 group-hover:text-blue-600 transition-colors">
            {endpoint.path}
          </code>
        </div>
        {endpoint.auth_required && (
          <Lock className="w-4 h-4 text-orange-500" />
        )}
      </div>
      <p className="text-sm text-gray-600 line-clamp-1">
        {endpoint.summary || 'No description'}
      </p>
      {endpoint.tags && endpoint.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {endpoint.tags.slice(0, 3).map((tag, i) => (
            <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
              {tag}
            </span>
          ))}
        </div>
      )}
    </button>
  );
};

// ============ SHARE MODAL ============
const ShareModal = ({ isOpen, onClose, project }) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/docs/${project?.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Share Project</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Public URL
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                />
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                {project?.is_public 
                  ? '✓ This project is public and can be viewed by anyone with the link.'
                  : '⚠️ This project is private. Change visibility in settings to share publicly.'
                }
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ MAIN PROJECT DETAIL PAGE ============
const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchProjectDetail();
  }, [id]);

  const fetchProjectDetail = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await projectService.getProject(id);
      
      if (result.error) throw result.error;
      
      setProject(result.data);
      
      // Extract endpoints from documentations
      const allEndpoints = result.data?.documentations?.flatMap(doc => doc.endpoints || []) || [];
      setEndpoints(allEndpoints);

      // Track view
      await projectService.trackEvent(id, 'view');
    } catch (err) {
      console.error('Error fetching project:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${project.name}"?`)) return;

    const result = await projectService.deleteProject(id);
    
    if (result.error) {
      alert('Error deleting project: ' + result.error.message);
      return;
    }

    navigate('/projects');
  };

  const handleEdit = () => {
    navigate(`/project/${id}/edit`);
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  // STEP 2: FIND dan REPLACE loading return
  if (loading) {
    return <SkeletonProjectDetail />;
  }

  // Error state
  if (error || !project) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Project</h3>
              <p className="text-sm text-red-700 mt-1">{error || 'Project not found'}</p>
              <button 
                onClick={() => navigate('/projects')}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
              >
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    draft: 'bg-yellow-100 text-yellow-700',
    archived: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <button onClick={() => navigate('/')} className="hover:text-blue-600">
          <Home className="w-4 h-4" />
        </button>
        <ChevronRight className="w-4 h-4" />
        <button onClick={() => navigate('/projects')} className="hover:text-blue-600">
          Projects
        </button>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900">{project.name}</span>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Book className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusColors[project.status]}`}>
                  {project.status}
                </span>
                {project.is_public && (
                  <span className="px-3 py-1 text-sm font-medium bg-blue-100 text-blue-700 rounded-full flex items-center">
                    <Globe className="w-3 h-3 mr-1" />
                    Public
                  </span>
                )}
              </div>
              <p className="text-gray-600 mb-2">{project.description || 'No description provided'}</p>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  Updated {getTimeAgo(project.updated_at)}
                </span>
                <span>Version {project.version}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShareModalOpen(true)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={handleEdit}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="Edit"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate(`/docs/${project.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View Docs
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Endpoints"
          value={endpoints.length}
          color="blue"
        />
        <StatCard
          icon={Eye}
          label="Total Views"
          value="0"
          color="green"
        />
        <StatCard
          icon={Users}
          label="Contributors"
          value="1"
          color="purple"
        />
        <StatCard
          icon={Activity}
          label="Last Updated"
          value={getTimeAgo(project.updated_at)}
          color="orange"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex space-x-1 p-2">
            {['Overview', 'Endpoints', 'Settings'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab.toLowerCase()
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Project Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Project Name</label>
                    <p className="text-gray-900 mt-1">{project.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Version</label>
                    <p className="text-gray-900 mt-1">{project.version}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <p className="text-gray-900 mt-1 capitalize">{project.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Visibility</label>
                    <p className="text-gray-900 mt-1">{project.is_public ? 'Public' : 'Private'}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-600">Base URL</label>
                    <p className="text-gray-900 mt-1">{project.base_url || 'Not set'}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-600">Description</label>
                    <p className="text-gray-900 mt-1">{project.description || 'No description'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Documentation Versions</h3>
                {project.documentations && project.documentations.length > 0 ? (
                  <div className="space-y-2">
                    {project.documentations.map(doc => (
                      <div key={doc.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{doc.title || 'Untitled'}</h4>
                            <p className="text-sm text-gray-600">Version {doc.version}</p>
                          </div>
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                            doc.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {doc.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>No documentation versions yet</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Endpoints Tab */}
          {activeTab === 'endpoints' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">API Endpoints ({endpoints.length})</h3>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm">
                  <Code className="w-4 h-4 mr-2" />
                  Add Endpoint
                </button>
              </div>

              {endpoints.length > 0 ? (
                <div className="space-y-2">
                  {endpoints.map(endpoint => (
                    <EndpointCard
                      key={endpoint.id}
                      endpoint={endpoint}
                      onClick={() => console.log('View endpoint:', endpoint)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Code className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">No endpoints yet</h4>
                  <p className="text-gray-600 mb-4">Import an OpenAPI file or create endpoints manually</p>
                  <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Import OpenAPI
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Project Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Public Access</p>
                      <p className="text-sm text-gray-600">Allow anyone with the link to view this project</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={project.is_public} className="sr-only peer" readOnly />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Danger Zone</h4>
                    <button
                      onClick={handleDelete}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Delete Project
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        project={project}
      />
    </div>
  );
};

export default ProjectDetailPage;