import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useToast } from '../components/Toast';
import { SkeletonDashboard } from '../components/Skeleton'; // Import sudah ada
import { 
  Book, TrendingUp, Users, Activity, Plus, ExternalLink, 
  Clock, FileText, BarChart3, ArrowUpRight, ArrowDownRight,
  Eye, Edit, Trash2, MoreVertical, ChevronRight, Loader2, AlertCircle
} from 'lucide-react';
import { projectService } from '../services/projectService';

// ============ STAT CARD COMPONENT ============
const StatCard = ({ title, value, change, changeType, icon: Icon, color, loading }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{value}</h3>
          {change && (
            <div className="flex items-center space-x-1">
              {changeType === 'up' ? (
                <ArrowUpRight className="w-4 h-4 text-green-600" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-red-600" />
              )}
              <span className={`text-sm font-medium ${changeType === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {change}
              </span>
              <span className="text-sm text-gray-500">vs last month</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

// ============ PROJECT CARD COMPONENT ============
const ProjectCard = ({ project, onDelete, onEdit }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    draft: 'bg-yellow-100 text-yellow-700',
    archived: 'bg-gray-100 text-gray-700',
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${project.name}"?`)) return;
    
    setDeleting(true);
    await onDelete(project.id);
    setDeleting(false);
    setShowMenu(false);
  };

  const projectColor = [
    'bg-gradient-to-br from-blue-500 to-blue-600',
    'bg-gradient-to-br from-green-500 to-green-600',
    'bg-gradient-to-br from-purple-500 to-purple-600',
    'bg-gradient-to-br from-orange-500 to-orange-600',
    'bg-gradient-to-br from-pink-500 to-pink-600',
  ][Math.floor(Math.random() * 5)];

  // Calculate time ago
  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
      }
    }
    return 'just now';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-lg ${projectColor} flex items-center justify-center`}>
            <Book className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{project.name}</h3>
            <p className="text-sm text-gray-500">{project.version}</p>
          </div>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-100 rounded"
            disabled={deleting}
          >
            {deleting ? (
              <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
            ) : (
              <MoreVertical className="w-5 h-5 text-gray-400" />
            )}
          </button>
          
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                <button 
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </button>
                <button 
                  onClick={() => onEdit(project)}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </button>
                <button 
                  onClick={handleDelete}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {project.description || 'No description provided'}
      </p>

      <div className="flex items-center justify-between mb-4">
        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${statusColors[project.status]}`}>
          {project.status}
        </span>
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span className="flex items-center">
            <FileText className="w-4 h-4 mr-1" />
            {project.endpoints || 0}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          Updated {getTimeAgo(project.updated_at)}
        </span>
        <button 
          onClick={() => navigate(`/docs/${project.id}`)}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center"
        >
          View Docs
          <ExternalLink className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
};

// ============ ACTIVITY ITEM COMPONENT ============
const ActivityItem = ({ activity }) => {
  const iconColors = {
    created: 'bg-green-100 text-green-600',
    updated: 'bg-blue-100 text-blue-600',
    deleted: 'bg-red-100 text-red-600',
    viewed: 'bg-purple-100 text-purple-600',
  };

  const icons = {
    created: Plus,
    updated: Edit,
    deleted: Trash2,
    viewed: Eye,
  };

  const Icon = icons[activity.action] || Activity;

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="flex items-start space-x-3 py-3 px-4">
      <div className={`w-8 h-8 rounded-full ${iconColors[activity.action]} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900">
          <span className="font-medium">{activity.profiles?.full_name || 'You'}</span> {activity.action} {activity.target_type}
        </p>
        <p className="text-sm text-gray-500 truncate">{activity.target_name}</p>
        <p className="text-xs text-gray-400 mt-1">{getTimeAgo(activity.created_at)}</p>
      </div>
    </div>
  );
};

// ============ MAIN DASHBOARD PAGE ============
const DashboardPage = () => {
  const navigate = useNavigate();
  
  // State management
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState(null);
  const [userName, setUserName] = useState('User');

const toast = useToast(); // STEP 2: useToast ditambahkan di sini

  // Fetch all data on component mount
  useEffect(() => {
    fetchDashboardData();
    fetchUserProfile();
  }, []);

const fetchUserProfile = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // First, ensure profile exists
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      
      if (checkError) {
        console.error('Error checking profile:', checkError);
        return;
      }

      // If profile doesn't exist, create it
      if (!existingProfile) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([{
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
          }]);
        
        if (insertError) {
          console.error('Error creating profile:', insertError);
        } else {
          setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'User');
        }
      } else if (existingProfile?.full_name) {
        setUserName(existingProfile.full_name);
      }
    }
  } catch (err) {
    console.error('Error fetching user profile:', err);
  }
};

// STEP 4: REPLACE fetchDashboardData
const fetchDashboardData = async () => {
  setLoading(true);
  setError(null);

  try {
    // Fetch stats with error handling
    let statsData = { totalProjects: 0, activeProjects: 0, totalEndpoints: 0, totalViews: 0 };
    let projectsData = [];
    let activitiesData = [];

    try {
      const statsResult = await projectService.getDashboardStats();
      if (!statsResult.error) {
        statsData = statsResult.data;
      }
    } catch (err) {
      console.warn('Stats fetch failed:', err);
    }

    try {
      const projectsResult = await projectService.getProjects();
      if (!projectsResult.error) {
        projectsData = projectsResult.data || [];
      }
    } catch (err) {
      console.warn('Projects fetch failed:', err);
    }

    try {
      const activitiesResult = await projectService.getRecentActivities(6);
      if (!activitiesResult.error) {
        activitiesData = activitiesResult.data || [];
      }
    } catch (err) {
      console.warn('Activities fetch failed:', err);
      // Activities is optional, don't show error
    }

    setStats(statsData);
    setProjects(projectsData);
    setActivities(activitiesData);
    
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
    setError('Failed to load some dashboard data. Please refresh the page.');
    toast.error('Failed to load dashboard data'); // Tambahan toast.error
  } finally {
    setLoading(false);
  }
};

  // STEP 3: REPLACE function handleDeleteProject
  const handleDeleteProject = async (projectId) => {
    const result = await projectService.deleteProject(projectId);
    
    if (result.error) {
      toast.error('Failed to delete project: ' + result.error.message); // Menggunakan toast.error
      return;
    }

    toast.success('Project deleted successfully!'); // Menggunakan toast.success
    
    // Refresh data
    fetchDashboardData();
  };

  const handleEditProject = (project) => {
    navigate(`/project/${project.id}/edit`);
  };

  const handleCreateProject = () => {
    navigate('/projects/new');
  };

  // Calculate stats with trends (mock trend for now)
  const statsCards = stats ? [
    {
      title: 'Total Projects',
      value: stats.totalProjects.toString(),
      change: '+18.2%',
      changeType: 'up',
      icon: Book,
      color: 'blue'
    },
    {
      title: 'API Endpoints',
      value: stats.totalEndpoints.toString(),
      change: '+23.5%',
      changeType: 'up',
      icon: FileText,
      color: 'green'
    },
    {
      title: 'Total Views',
      value: stats.totalViews >= 1000 ? `${(stats.totalViews / 1000).toFixed(1)}K` : stats.totalViews.toString(),
      change: '+12.3%',
      changeType: 'up',
      icon: TrendingUp,
      color: 'purple'
    },
    {
      title: 'Active Projects',
      value: stats.activeProjects.toString(),
      change: stats.activeProjects > 0 ? '+5.2%' : '0%',
      changeType: stats.activeProjects > 0 ? 'up' : 'down',
      icon: Activity,
      color: 'orange'
    },
  ] : [];

  // Error state
  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Dashboard</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <button 
                onClick={fetchDashboardData}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // >>>>>> PERUBAHAN UTAMA: MENGGANTI LOADING SKELETON BAWAAN DENGAN SKELETONDASHBOARD <<<<<<
  if (loading) {
    return <SkeletonDashboard />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {userName}! 👋</h1>
            <p className="text-blue-100">
              You have {stats?.totalProjects || 0} projects and {stats?.totalEndpoints || 0} documented endpoints.
            </p>
          </div>
          <button 
            onClick={handleCreateProject}
            className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Project
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Loading dihilangkan karena sudah dihandle oleh return SkeletonDashboard di atas */}
        {statsCards.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/import')}
            className="w-full bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 hover:border-blue-400 hover:bg-blue-50 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Import API</h3>
            <p className="text-sm text-gray-600">Upload OpenAPI/Swagger file</p>
          </button>

          <button
            onClick={handleCreateProject}
            className="w-full bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 hover:border-green-400 hover:bg-green-50 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-lg bg-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Book className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">New Project</h3>
            <p className="text-sm text-gray-600">Create project from scratch</p>
          </button>

          <button
            onClick={() => navigate('/analytics')}
            className="w-full bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 hover:border-purple-400 hover:bg-purple-50 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-lg bg-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">View Analytics</h3>
            <p className="text-sm text-gray-600">Check detailed statistics</p>
          </button>
        </div>
      </div>

      {/* Recent Projects & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects - 2/3 width */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Projects</h2>
            <button 
              onClick={() => navigate('/projects')}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center"
            >
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>

          {/* Loading state sebelumnya di sini juga dihilangkan */}
          {projects.length === 0 ? (
            // Empty state
            <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
              <Book className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects yet</h3>
              <p className="text-gray-600 mb-6">Create your first API documentation project</p>
              <button
                onClick={handleCreateProject}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((project) => (
                <ProjectCard 
                  key={project.id} 
                  project={project}
                  onDelete={handleDeleteProject}
                  onEdit={handleEditProject}
                />
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity - 1/3 width */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
            {/* Loading state sebelumnya di sini juga dihilangkan */}
            {activities.length === 0 ? (
              <div className="p-8 text-center">
                <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No recent activity</p>
              </div>
            ) : (
              activities.map((activity, index) => (
                <ActivityItem key={index} activity={activity} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;