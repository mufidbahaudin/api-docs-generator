import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Search, Book, ChevronRight, ChevronDown, Copy, Check, 
  Play, Code, Lock, AlertCircle, Loader2, X, Settings
} from 'lucide-react';
import { supabase } from '../services/supabase';
import { projectService } from '../services/projectService';

// ============ SIDEBAR COMPONENT ============
const DocsSidebar = ({ project, endpoints, activeEndpoint, onSelectEndpoint, searchQuery, setSearchQuery }) => {
  const [expandedTags, setExpandedTags] = useState({});
  
  // Group endpoints by tags
  const groupedEndpoints = endpoints.reduce((acc, endpoint) => {
    const tags = endpoint.tags && endpoint.tags.length > 0 ? endpoint.tags : ['Default'];
    tags.forEach(tag => {
      if (!acc[tag]) acc[tag] = [];
      acc[tag].push(endpoint);
    });
    return acc;
  }, {});

  // Filter by search
  const filteredGroups = Object.entries(groupedEndpoints).reduce((acc, [tag, eps]) => {
    const filtered = eps.filter(ep => 
      ep.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.method.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (filtered.length > 0) {
      acc[tag] = filtered;
    }
    return acc;
  }, {});

  const toggleTag = (tag) => {
    setExpandedTags(prev => ({ ...prev, [tag]: !prev[tag] }));
  };

  // Auto-expand tag containing active endpoint
  useEffect(() => {
    if (activeEndpoint) {
      const tags = activeEndpoint.tags || ['Default'];
      const newExpanded = { ...expandedTags };
      tags.forEach(tag => {
        newExpanded[tag] = true;
      });
      setExpandedTags(newExpanded);
    }
  }, [activeEndpoint?.id]);

  const methodColors = {
    GET: 'bg-blue-500',
    POST: 'bg-green-500',
    PUT: 'bg-orange-500',
    PATCH: 'bg-purple-500',
    DELETE: 'bg-red-500',
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Book className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-sm truncate">{project?.name}</h2>
            <p className="text-xs text-gray-500">{project?.version}</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search endpoints..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Endpoints List */}
      <div className="flex-1 overflow-y-auto p-3">
        {Object.entries(filteredGroups).map(([tag, eps]) => (
          <div key={tag} className="mb-2">
            <button
              onClick={() => toggleTag(tag)}
              className="flex items-center w-full px-2 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded"
            >
              {expandedTags[tag] ? 
                <ChevronDown className="w-4 h-4 mr-1" /> : 
                <ChevronRight className="w-4 h-4 mr-1" />
              }
              {tag}
              <span className="ml-auto text-xs text-gray-500">{eps.length}</span>
            </button>
            
            {expandedTags[tag] && (
              <div className="ml-5 mt-1 space-y-0.5">
                {eps.map(endpoint => (
                  <button
                    key={endpoint.id}
                    onClick={() => onSelectEndpoint(endpoint)}
                    className={`flex items-center w-full px-2 py-1.5 rounded text-xs transition-colors ${
                      activeEndpoint?.id === endpoint.id 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <span className={`${methodColors[endpoint.method]} text-white px-1.5 py-0.5 rounded text-xs font-bold mr-2 flex-shrink-0`}>
                      {endpoint.method}
                    </span>
                    <span className="truncate font-mono">{endpoint.path}</span>
                    {endpoint.auth_required && (
                      <Lock className="w-3 h-3 ml-1 text-orange-500 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {Object.keys(filteredGroups).length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Search className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No endpoints found</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ============ TRY IT OUT PANEL ============
const TryItOutPanel = ({ endpoint, baseUrl }) => {
  const [params, setParams] = useState({});
  const [headers, setHeaders] = useState({ 'Content-Type': 'application/json' });
  const [body, setBody] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const pathParams = endpoint.parameters?.filter(p => p.in === 'path') || [];
  const queryParams = endpoint.parameters?.filter(p => p.in === 'query') || [];
  const headerParams = endpoint.parameters?.filter(p => p.in === 'header') || [];

  const handleSendRequest = async () => {
    setLoading(true);
    setResponse(null);

    try {
      // Build URL
      let url = baseUrl + endpoint.path;
      
      // Replace path params
      pathParams.forEach(param => {
        url = url.replace(`{${param.name}}`, params[param.name] || '');
      });

      // Add query params
      const queryString = queryParams
        .filter(param => params[param.name])
        .map(param => `${param.name}=${encodeURIComponent(params[param.name])}`)
        .join('&');
      
      if (queryString) url += `?${queryString}`;

      // Build headers
      const requestHeaders = { ...headers };
      headerParams.forEach(param => {
        if (params[param.name]) {
          requestHeaders[param.name] = params[param.name];
        }
      });

      // Send request
      const startTime = Date.now();
      const fetchResponse = await fetch(url, {
        method: endpoint.method,
        headers: requestHeaders,
        body: ['POST', 'PUT', 'PATCH'].includes(endpoint.method) ? body : undefined,
      });

      const endTime = Date.now();
      const responseData = await fetchResponse.text();
      
      let parsedData;
      try {
        parsedData = JSON.parse(responseData);
      } catch {
        parsedData = responseData;
      }

      setResponse({
        status: fetchResponse.status,
        statusText: fetchResponse.statusText,
        headers: Object.fromEntries(fetchResponse.headers.entries()),
        data: parsedData,
        time: endTime - startTime,
      });
    } catch (error) {
      setResponse({
        error: true,
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Try it out</h3>
        <button
          onClick={handleSendRequest}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center text-sm"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Send Request
        </button>
      </div>

      {/* Parameters */}
      {pathParams.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Path Parameters</label>
          <div className="space-y-2">
            {pathParams.map(param => (
              <div key={param.name}>
                <input
                  type="text"
                  placeholder={param.name}
                  value={params[param.name] || ''}
                  onChange={(e) => setParams({ ...params, [param.name]: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                {param.description && (
                  <p className="text-xs text-gray-500 mt-1">{param.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {queryParams.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Query Parameters</label>
          <div className="space-y-2">
            {queryParams.map(param => (
              <div key={param.name} className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder={param.name}
                  value={params[param.name] || ''}
                  onChange={(e) => setParams({ ...params, [param.name]: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <span className="text-xs text-gray-500">{param.schema?.type || 'string'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {['POST', 'PUT', 'PATCH'].includes(endpoint.method) && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Request Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={6}
            placeholder='{ "key": "value" }'
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono"
          />
        </div>
      )}

      {/* Response */}
      {response && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium ${response.error ? 'text-red-600' : 'text-green-600'}`}>
              {response.error ? '● Error' : `● ${response.status} ${response.statusText}`}
            </span>
            {response.time && (
              <span className="text-xs text-gray-500">{response.time}ms</span>
            )}
          </div>
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-white text-xs font-mono">
              {JSON.stringify(response.data || response.message, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

// ============ CODE EXAMPLES COMPONENT ============
const CodeExamples = ({ endpoint, baseUrl }) => {
  const [language, setLanguage] = useState('javascript');
  const [copied, setCopied] = useState(false);

  const generateCode = () => {
    const url = baseUrl + endpoint.path;
    const method = endpoint.method;

    const examples = {
      javascript: `fetch('${url}', {
  method: '${method}',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
  }${method !== 'GET' ? `,
  body: JSON.stringify({
    // your data here
  })` : ''}
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));`,
      
      python: `import requests

url = '${url}'
headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
}${method !== 'GET' ? `
data = {
    # your data here
}

response = requests.${method.toLowerCase()}(url, headers=headers, json=data)` : `

response = requests.${method.toLowerCase()}(url, headers=headers)`}
print(response.json())`,
      
      curl: `curl -X ${method} '${url}' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN'${method !== 'GET' ? ` \\
  -d '{
    "key": "value"
  }'` : ''}`,
    };

    return examples[language] || examples.javascript;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">Code Examples</h3>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="curl">cURL</option>
        </select>
      </div>
      
      <div className="bg-gray-900 rounded-lg p-4 relative">
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
        <pre className="text-white text-sm font-mono overflow-x-auto pr-12">
          {generateCode()}
        </pre>
      </div>
    </div>
  );
};

// ============ MAIN DOCUMENTATION VIEWER ============
const DocumentationViewerPage = () => {
  const { id } = useParams();
  
  const [project, setProject] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [activeEndpoint, setActiveEndpoint] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDocumentation();
  }, [id]);

  const fetchDocumentation = async () => {
    setLoading(true);
    try {
      const result = await projectService.getProject(id);
      
      if (result.error) throw result.error;
      
      setProject(result.data);
      
      const allEndpoints = result.data?.documentations?.flatMap(doc => doc.endpoints || []) || [];
      setEndpoints(allEndpoints);
      
      if (allEndpoints.length > 0) {
        setActiveEndpoint(allEndpoints[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Documentation</h2>
          <p className="text-gray-600">{error || 'Documentation not found'}</p>
        </div>
      </div>
    );
  }

  const methodColors = {
    GET: 'bg-blue-500',
    POST: 'bg-green-500',
    PUT: 'bg-orange-500',
    PATCH: 'bg-purple-500',
    DELETE: 'bg-red-500',
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <DocsSidebar
        project={project}
        endpoints={endpoints}
        activeEndpoint={activeEndpoint}
        onSelectEndpoint={setActiveEndpoint}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Main Content */}
      <div className="flex-1 ml-80 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-8">
          {activeEndpoint ? (
            <>
              {/* Endpoint Header */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`${methodColors[activeEndpoint.method]} text-white px-4 py-2 rounded-lg font-bold`}>
                    {activeEndpoint.method}
                  </span>
                  <code className="text-xl font-mono font-semibold text-gray-900">
                    {activeEndpoint.path}
                  </code>
                  {activeEndpoint.auth_required && (
                    <div className="flex items-center px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm">
                      <Lock className="w-4 h-4 mr-1" />
                      Auth Required
                    </div>
                  )}
                </div>
                
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {activeEndpoint.summary || 'No summary'}
                </h1>
                
                {activeEndpoint.description && (
                  <p className="text-gray-600">{activeEndpoint.description}</p>
                )}
              </div>

              {/* Try It Out */}
              {project.base_url && (
                <TryItOutPanel endpoint={activeEndpoint} baseUrl={project.base_url} />
              )}

              {/* Tabs */}
              <div className="bg-white rounded-lg border border-gray-200 mb-6">
                <div className="border-b border-gray-200">
                  <div className="flex space-x-1 p-2">
                    {['Parameters', 'Responses', 'Code Examples'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '-'))}
                        className={`px-4 py-2 text-sm font-medium rounded-lg ${
                          activeTab === tab.toLowerCase().replace(' ', '-')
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
                  {/* Parameters Tab */}
                  {activeTab === 'parameters' && (
                    <div>
                      {activeEndpoint.parameters && activeEndpoint.parameters.length > 0 ? (
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-2 font-medium">Name</th>
                              <th className="text-left py-2 font-medium">Type</th>
                              <th className="text-left py-2 font-medium">In</th>
                              <th className="text-left py-2 font-medium">Required</th>
                              <th className="text-left py-2 font-medium">Description</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeEndpoint.parameters.map((param, i) => (
                              <tr key={i} className="border-b border-gray-100">
                                <td className="py-3">
                                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">{param.name}</code>
                                </td>
                                <td className="py-3 text-gray-600">{param.schema?.type || 'string'}</td>
                                <td className="py-3 text-gray-600">{param.in}</td>
                                <td className="py-3">
                                  {param.required ? (
                                    <span className="text-red-600 font-medium">Required</span>
                                  ) : (
                                    <span className="text-gray-500">Optional</span>
                                  )}
                                </td>
                                <td className="py-3 text-gray-600">{param.description || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="text-gray-500 text-center py-8">No parameters</p>
                      )}
                    </div>
                  )}

                  {/* Responses Tab */}
                  {activeTab === 'responses' && (
                    <div className="space-y-4">
                      {Object.entries(activeEndpoint.responses || {}).map(([code, response]) => (
                        <div key={code} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`font-mono font-semibold ${
                              code.startsWith('2') ? 'text-green-600' : 
                              code.startsWith('4') ? 'text-orange-600' : 
                              'text-red-600'
                            }`}>
                              {code}
                            </span>
                            <span className="text-sm text-gray-600">{response.description}</span>
                          </div>
                          {response.content && (
                            <div className="bg-gray-50 rounded p-3 mt-2">
                              <pre className="text-xs overflow-x-auto">
                                {JSON.stringify(response.content, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Code Examples Tab */}
                  {activeTab === 'code-examples' && (
                    <CodeExamples endpoint={activeEndpoint} baseUrl={project.base_url || 'https://api.example.com'} />
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No Endpoints</h2>
              <p className="text-gray-600">Import an OpenAPI file to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentationViewerPage;