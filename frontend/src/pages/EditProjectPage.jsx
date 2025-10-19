import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Trash2, AlertCircle } from 'lucide-react';
import { projectService } from '../services/projectService';
import { useToast } from '../components/Toast';
import { SkeletonForm } from '../components/Skeleton'; // STEP 1: Import ditambahkan

const EditProjectPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    version: '1.0.0',
    status: 'draft',
    base_url: '',
    is_public: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    setLoading(true);
    try {
      const result = await projectService.getProject(id);
      
      if (result.error) throw result.error;
      
      const project = result.data;
      setFormData({
        name: project.name || '',
        description: project.description || '',
        version: project.version || '1.0.0',
        status: project.status || 'draft',
        base_url: project.base_url || '',
        is_public: project.is_public || false,
      });
    } catch (err) {
      toast.error('Failed to load project: ' + err.message);
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Project name must be at least 3 characters';
    }
    
    if (formData.version && !/^\d+\.\d+\.\d+$/.test(formData.version)) {
      newErrors.version = 'Version must be in format X.Y.Z (e.g., 1.0.0)';
    }
    
    if (formData.base_url && !/^https?:\/\/.+/.test(formData.base_url)) {
      newErrors.base_url = 'Base URL must start with http:// or https://';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors before saving');
      return;
    }
    
    setSaving(true);
    
    try {
      const result = await projectService.updateProject(id, formData);
      
      if (result.error) throw result.error;
      
      toast.success('Project updated successfully!');
      
      // Redirect after short delay
      setTimeout(() => {
        navigate(`/project/${id}`);
      }, 1000);
      
    } catch (err) {
      toast.error('Failed to update project: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmMessage = `Are you sure you want to delete this project? This action cannot be undone.`;
    
    if (!confirm(confirmMessage)) return;
    
    setDeleting(true);
    
    try {
      const result = await projectService.deleteProject(id);
      
      if (result.error) throw result.error;
      
      toast.success('Project deleted successfully');
      
      setTimeout(() => {
        navigate('/projects');
      }, 1000);
      
    } catch (err) {
      toast.error('Failed to delete project: ' + err.message);
      setDeleting(false);
    }
  };

  const handleCancel = () => {
    if (confirm('Discard changes?')) {
      navigate(`/project/${id}`);
    }
  };

  // STEP 2: FIND dan REPLACE loading return
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <SkeletonForm />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(`/project/${id}`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Project</h1>
            <p className="text-gray-600 mt-1">Update your project details</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="My Awesome API"
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Brief description of your API..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="mt-1 text-xs text-gray-500">
              {formData.description.length}/500 characters
            </p>
          </div>

          {/* Version & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Version
              </label>
              <input
                type="text"
                name="version"
                value={formData.version}
                onChange={handleChange}
                placeholder="1.0.0"
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.version 
                    ? 'border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {errors.version && (
                <p className="mt-1 text-xs text-red-600">{errors.version}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Base URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Base URL
            </label>
            <input
              type="url"
              name="base_url"
              value={formData.base_url}
              onChange={handleChange}
              placeholder="https://api.example.com"
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.base_url 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
            />
            {errors.base_url && (
              <p className="mt-1 text-xs text-red-600">{errors.base_url}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              The base URL for your API endpoints
            </p>
          </div>

          {/* Visibility */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Visibility</h3>
            <label className="flex items-start cursor-pointer group">
              <input
                type="checkbox"
                name="is_public"
                checked={formData.is_public}
                onChange={handleChange}
                className="w-5 h-5 mt-0.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="ml-3">
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  Make this project public
                </span>
                <p className="text-xs text-gray-500 mt-0.5">
                  Public projects can be viewed by anyone with the link
                </p>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || saving}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Project
                </>
              )}
            </button>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving || deleting}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || deleting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Tips</h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Keep your project name descriptive and concise</li>
          <li>Use semantic versioning (e.g., 1.0.0, 1.2.3)</li>
          <li>Set status to "Active" when ready for production</li>
          <li>Public projects are visible to anyone with the link</li>
        </ul>
      </div>
    </div>
  );
};

export default EditProjectPage;