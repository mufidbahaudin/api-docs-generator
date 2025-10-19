import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, FileText, Link as LinkIcon, Code, CheckCircle, 
  AlertCircle, Loader2, X, File, Download, Globe
} from 'lucide-react';
import { supabase } from '../services/supabase';
import jsyaml from 'js-yaml';

// ============ FILE UPLOAD ZONE ============
const FileUploadZone = ({ onFileSelect, isDragging, setIsDragging }) => {
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
        isDragging 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input
        type="file"
        accept=".json,.yaml,.yml"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      
      <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
          isDragging ? 'bg-blue-100' : 'bg-gray-100'
        }`}>
          <Upload className={`w-8 h-8 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop your OpenAPI file here
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          or click to browse your files
        </p>
        
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <FileText className="w-4 h-4" />
          <span>Supports: JSON, YAML (.json, .yaml, .yml)</span>
        </div>
      </div>
    </div>
  );
};

// ============ URL IMPORT FORM ============
const URLImportForm = ({ url, setUrl, onImport, loading }) => {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          OpenAPI Specification URL
        </label>
        <div className="flex space-x-2">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/openapi.json"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={onImport}
            disabled={!url || loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                Import
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Examples:</strong><br />
          • https://petstore3.swagger.io/api/v3/openapi.json<br />
          • https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.0/petstore.yaml
        </p>
      </div>
    </div>
  );
};

// ============ PREVIEW COMPONENT ============
const OpenAPIPreview = ({ spec, onConfirm, onCancel, loading }) => {
  const info = spec?.info || {};
  const paths = spec?.paths || {};
  const pathCount = Object.keys(paths).length;
  
  // Count endpoints by method
  const methodCounts = {};
  Object.values(paths).forEach(pathItem => {
    Object.keys(pathItem).forEach(method => {
      if (['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
        const upperMethod = method.toUpperCase();
        methodCounts[upperMethod] = (methodCounts[upperMethod] || 0) + 1;
      }
    });
  });

  const methodColors = {
    GET: 'bg-blue-100 text-blue-700',
    POST: 'bg-green-100 text-green-700',
    PUT: 'bg-orange-100 text-orange-700',
    PATCH: 'bg-purple-100 text-purple-700',
    DELETE: 'bg-red-100 text-red-700',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">{info.title || 'Untitled API'}</h3>
            <p className="text-blue-100 mb-2">{info.description || 'No description'}</p>
            <div className="flex items-center space-x-4 text-sm">
              <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full">
                Version {info.version || '1.0.0'}
              </span>
              <span>{pathCount} paths</span>
              <span>{Object.values(methodCounts).reduce((a, b) => a + b, 0)} endpoints</span>
            </div>
          </div>
          <CheckCircle className="w-12 h-12" />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Method Breakdown */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Endpoints by Method</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(methodCounts).map(([method, count]) => (
              <div
                key={method}
                className={`px-4 py-2 rounded-lg ${methodColors[method]} font-medium`}
              >
                {method}: {count}
              </div>
            ))}
          </div>
        </div>

        {/* Sample Endpoints */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Sample Endpoints</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {Object.entries(paths).slice(0, 10).map(([path, pathItem]) => (
              <div key={path} className="flex items-center space-x-2 text-sm">
                <div className="flex space-x-1">
                  {Object.keys(pathItem)
                    .filter(m => ['get', 'post', 'put', 'patch', 'delete'].includes(m.toLowerCase()))
                    .map(method => (
                      <span
                        key={method}
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          methodColors[method.toUpperCase()]
                        }`}
                      >
                        {method.toUpperCase()}
                      </span>
                    ))}
                </div>
                <code className="text-gray-700 font-mono">{path}</code>
              </div>
            ))}
            {Object.keys(paths).length > 10 && (
              <p className="text-sm text-gray-500 italic">
                ... and {Object.keys(paths).length - 10} more
              </p>
            )}
          </div>
        </div>

        {/* Servers */}
        {spec.servers && spec.servers.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Base URLs</h4>
            <div className="space-y-2">
              {spec.servers.map((server, i) => (
                <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <code className="text-sm text-gray-700">{server.url}</code>
                  {server.description && (
                    <p className="text-xs text-gray-500 mt-1">{server.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Import to Project
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============ MAIN IMPORT PAGE ============
const ImportOpenAPIPage = () => {
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('file'); // 'file' or 'url'
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [url, setUrl] = useState('');
  const [spec, setSpec] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Parse OpenAPI spec
  const parseSpec = async (content, filename) => {
    try {
      let parsed;
      
      if (filename.endsWith('.json')) {
        parsed = JSON.parse(content);
      } else if (filename.endsWith('.yaml') || filename.endsWith('.yml')) {
        parsed = jsyaml.load(content);
      } else {
        // Try JSON first, then YAML
        try {
          parsed = JSON.parse(content);
        } catch {
          parsed = jsyaml.load(content);
        }
      }

      // Validate it's an OpenAPI spec
      if (!parsed.openapi && !parsed.swagger) {
        throw new Error('Invalid OpenAPI specification. Missing "openapi" or "swagger" field.');
      }

      return parsed;
    } catch (err) {
      throw new Error(`Failed to parse file: ${err.message}`);
    }
  };

  // Handle file selection
  const handleFileSelect = async (file) => {
    setError(null);
    setSuccess(null);
    setSelectedFile(file);
    setLoading(true);

    try {
      const content = await file.text();
      const parsed = await parseSpec(content, file.name);
      setSpec(parsed);
      setSuccess('File parsed successfully!');
    } catch (err) {
      setError(err.message);
      setSelectedFile(null);
    } finally {
      setLoading(false);
    }
  };

  // Handle URL import
  const handleURLImport = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.statusText}`);
      }

      const content = await response.text();
      const parsed = await parseSpec(content, url);
      setSpec(parsed);
      setSuccess('Specification loaded successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Import to database
  const handleImportConfirm = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const info = spec.info || {};
      const paths = spec.paths || {};

      // Create project
      const projectSlug = `${(info.title || 'api').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
      
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert([{
          user_id: user.id,
          name: info.title || 'Imported API',
          description: info.description || '',
          version: info.version || '1.0.0',
          slug: projectSlug,
          status: 'active',
          base_url: spec.servers?.[0]?.url || '',
          is_public: false,
        }])
        .select()
        .single();

      if (projectError) throw projectError;

      // Create documentation
      const { data: documentation, error: docError } = await supabase
        .from('documentations')
        .insert([{
          project_id: project.id,
          version: info.version || '1.0.0',
          title: info.title || 'API Documentation',
          description: info.description || '',
          openapi_spec: spec,
          is_active: true,
        }])
        .select()
        .single();

      if (docError) throw docError;

      // Create endpoints
      const endpoints = [];
      Object.entries(paths).forEach(([path, pathItem]) => {
        ['get', 'post', 'put', 'patch', 'delete'].forEach(method => {
          const operation = pathItem[method];
          if (operation) {
            endpoints.push({
              documentation_id: documentation.id,
              method: method.toUpperCase(),
              path: path,
              summary: operation.summary || '',
              description: operation.description || '',
              tags: operation.tags || [],
              parameters: operation.parameters || [],
              request_body: operation.requestBody || null,
              responses: operation.responses || {},
              auth_required: !!operation.security,
              deprecated: !!operation.deprecated,
            });
          }
        });
      });

      if (endpoints.length > 0) {
        const { error: endpointsError } = await supabase
          .from('endpoints')
          .insert(endpoints);

        if (endpointsError) throw endpointsError;
      }

      // Log activity
      await supabase.from('activities').insert([{
        user_id: user.id,
        project_id: project.id,
        action: 'created',
        target_type: 'project',
        target_name: project.name,
      }]);

      setSuccess(`Successfully imported ${endpoints.length} endpoints!`);
      
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate(`/project/${project.id}`);
      }, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSpec(null);
    setSelectedFile(null);
    setUrl('');
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Import OpenAPI Specification</h1>
        <p className="text-gray-600">
          Upload your OpenAPI/Swagger file or import from URL to automatically generate documentation
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-red-800">Error</h4>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-green-800">Success</h4>
              <p className="text-sm text-green-700 mt-1">{success}</p>
            </div>
            <button onClick={() => setSuccess(null)} className="text-green-600 hover:text-green-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {!spec ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          {/* Tabs */}
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('file')}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'file'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Upload className="w-4 h-4 inline-block mr-2" />
              Upload File
            </button>
            <button
              onClick={() => setActiveTab('url')}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'url'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <LinkIcon className="w-4 h-4 inline-block mr-2" />
              Import from URL
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'file' ? (
            <FileUploadZone
              onFileSelect={handleFileSelect}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
            />
          ) : (
            <URLImportForm
              url={url}
              setUrl={setUrl}
              onImport={handleURLImport}
              loading={loading}
            />
          )}
        </div>
      ) : (
        <OpenAPIPreview
          spec={spec}
          onConfirm={handleImportConfirm}
          onCancel={handleCancel}
          loading={loading}
        />
      )}
    </div>
  );
};

export default ImportOpenAPIPage;