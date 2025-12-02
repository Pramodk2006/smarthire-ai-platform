import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';
import { useAppStore, type JobApplication, type Analytics } from "~/lib/store";

// Legacy interfaces for contacts (keeping for compatibility)
interface Contact {
  name: string;
  role: string;
  email?: string;
  phone?: string;
  notes?: string;
}



export function JobTrackingDashboard() {
  const { 
    applications, 
    analytics, 
    fetchApplications, 
    addApplication, 
    updateApplication, 
    deleteApplication,
    isLoading,
    error 
  } = useAppStore();
  
  const [activeView, setActiveView] = useState<'overview' | 'table' | 'analytics'>('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // load applications on mount
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Handle delete application
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }
    
    await deleteApplication(id);
  };

  // Handle update application
  const handleUpdate = async (id: string, updates: Partial<JobApplication>) => {
    console.log('Updating application:', id, updates);
    await updateApplication(id, updates);
  };

  // Filter applications
  const filteredApplications = applications.filter(app => {
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchesSearch = app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         app.position.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    const colors = {
      'applied': 'bg-blue-100 text-blue-800',
      'screening': 'bg-yellow-100 text-yellow-800',
      'interview': 'bg-purple-100 text-purple-800',
      'final-round': 'bg-orange-100 text-orange-800',
      'offer': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'withdrawn': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'applied': 'Applied',
      'screening': 'Phone Screen',
      'interview': 'Interview',
      'final-round': 'Final Round',
      'offer': 'Offer',
      'rejected': 'Rejected',
      'withdrawn': 'Withdrawn'
    };
    return labels[status as keyof typeof labels] || status;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Job Applications</h1>
              <p className="text-gray-600">Track and manage your job search pipeline</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <span className="mr-2">+</span>
              Add Application
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveView('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === 'table'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              All Applications
            </button>
            <button
              onClick={() => setActiveView('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === 'analytics'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeView === 'overview' && analytics && (
          <OverviewTab 
            applications={applications}
            analytics={analytics}
            getStatusColor={getStatusColor}
            getStatusLabel={getStatusLabel}
          />
        )}

        {/* Table Tab */}
        {activeView === 'table' && (
          <TableTab
            applications={filteredApplications}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            getStatusColor={getStatusColor}
            getStatusLabel={getStatusLabel}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
          />
        )}

        {/* Analytics Tab */}
        {activeView === 'analytics' && analytics && (
          <AnalyticsTab analytics={analytics} />
        )}
      </div>

      {/* Add Application Modal */}
      {showAddModal && (
        <AddApplicationModal
          onClose={() => setShowAddModal(false)}
          onAdd={async (newApp) => {
            await addApplication(newApp);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ 
  applications, 
  analytics, 
  getStatusColor, 
  getStatusLabel 
}: {
  applications: JobApplication[];
  analytics: Analytics;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
}) {
  const activeApplications = applications.filter(app => 
    !['rejected', 'withdrawn', 'offer'].includes(app.status)
  );

  const urgentActions = applications.filter(app => 
    app.nextActionDate && new Date(app.nextActionDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  );

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Applications"
          value={analytics.totalApplications}
          subtitle="This month"
          trend="+12%"
          trendUp={true}
            icon=""
        />
        <MetricCard
          title="Response Rate"
          value={`${analytics.responseRate}%`}
          subtitle="Above industry avg"
          trend="+5%"
          trendUp={true}
            icon=""
        />
        <MetricCard
          title="Active Pipeline"
          value={activeApplications.length}
          subtitle="In progress"
          trend="Steady"
          trendUp={null}
            icon=""
        />
        <MetricCard
          title="Avg Response Time"
          value={`${analytics.avgResponseTime} days`}
          subtitle="Getting faster"
          trend="-2 days"
          trendUp={true}
            icon=""
        />
      </div>

      {/* Pipeline Status */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Pipeline Status</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {analytics.statusDistribution.map((status, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`w-12 h-12 ${status.color} rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold`}>
                {status.count}
              </div>
              <div className="text-sm font-medium text-gray-900">{status.status}</div>
              <div className="text-xs text-gray-600">
                {((status.count / analytics.totalApplications) * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Applications & Urgent Actions */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Applications */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Applications</h3>
          <div className="space-y-4">
            {applications.slice(0, 5).map((app) => (
              <div key={app.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{app.company}</div>
                  <div className="text-sm text-gray-600">{app.position}</div>
                  <div className="text-xs text-gray-500">{new Date(app.appliedDate).toLocaleDateString()}</div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                  {getStatusLabel(app.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Urgent Actions */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Urgent Actions
            {urgentActions.length > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                {urgentActions.length}
              </span>
            )}
          </h3>
          <div className="space-y-4">
            {urgentActions.length > 0 ? (
              urgentActions.map((app) => (
                <div key={app.id} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="font-medium text-red-900">{app.company}</div>
                  <div className="text-sm text-red-700">{app.nextAction}</div>
                  <div className="text-xs text-red-600 mt-1">
                    Due: {app.nextActionDate ? new Date(app.nextActionDate).toLocaleDateString() : 'ASAP'}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-2xl mb-2">✅</div>
                <div>No urgent actions</div>
                <div className="text-sm">You're all caught up!</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Table Tab Component
function TableTab({
  applications,
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  getStatusColor,
  getStatusLabel,
  onDelete,
  onUpdate
}: {
  applications: JobApplication[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: Partial<JobApplication>) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<JobApplication>>({});
  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search companies or positions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="screening">Phone Screen</option>
              <option value="interview">Interview</option>
              <option value="final-round">Final Round</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company & Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applied Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Action
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    {editingId === app.id ? (
                      <div className="space-y-2 min-w-48">
                        <input
                          type="text"
                          value={editForm.company || app.company}
                          onChange={(e) => setEditForm({...editForm, company: e.target.value})}
                          className="w-full px-3 py-1 border border-gray-300 rounded text-sm font-medium focus:ring-1 focus:ring-blue-500"
                          placeholder="Company"
                        />
                        <input
                          type="text"
                          value={editForm.position || app.position}
                          onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                          className="w-full px-3 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                          placeholder="Position"
                        />
                        <input
                          type="text"
                          value={editForm.location || app.location}
                          onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                          className="w-full px-3 py-1 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500"
                          placeholder="Location"
                        />
                      </div>
                    ) : (
                      <div>
                        <div className="text-sm font-medium text-gray-900">{app.company}</div>
                        <div className="text-sm text-gray-600">{app.position}</div>
                        <div className="text-xs text-gray-500">{app.location}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === app.id ? (
                      <select
                        value={editForm.status || app.status}
                        onChange={(e) => setEditForm({...editForm, status: e.target.value as JobApplication['status']})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      >
                        <option value="applied">Applied</option>
                        <option value="screening">Phone Screen</option>
                        <option value="interview">Interview</option>
                        <option value="final-round">Final Round</option>
                        <option value="offer">Offer</option>
                        <option value="rejected">Rejected</option>
                        <option value="withdrawn">Withdrawn</option>
                      </select>
                    ) : (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                        {getStatusLabel(app.status)}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {editingId === app.id ? (
                      <input
                        type="date"
                        value={editForm.appliedDate || app.appliedDate}
                        onChange={(e) => setEditForm({...editForm, appliedDate: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                    ) : (
                      new Date(app.appliedDate).toLocaleDateString()
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {editingId === app.id ? (
                      <input
                        type="text"
                        value={editForm.salary || app.salary || ''}
                        onChange={(e) => setEditForm({...editForm, salary: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-w-32"
                        placeholder="e.g., $120k - $150k"
                      />
                    ) : (
                      app.salary || 'Not disclosed'
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === app.id ? (
                      <div className="space-y-2 min-w-40">
                        <input
                          type="text"
                          value={editForm.nextAction || app.nextAction || ''}
                          onChange={(e) => setEditForm({...editForm, nextAction: e.target.value})}
                          className="w-full px-3 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                          placeholder="Next action..."
                        />
                        <input
                          type="date"
                          value={editForm.nextActionDate || app.nextActionDate || ''}
                          onChange={(e) => setEditForm({...editForm, nextActionDate: e.target.value})}
                          className="w-full px-3 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    ) : (
                      app.nextAction ? (
                        <div>
                          <div className="text-sm text-gray-900">{app.nextAction}</div>
                          {app.nextActionDate && (
                            <div className="text-xs text-gray-500">
                              {new Date(app.nextActionDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">No actions</span>
                      )
                    )}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    {editingId === app.id ? (
                      <div className="flex flex-col space-y-2 min-w-20">
                        <button
                          onClick={async () => {
                            await onUpdate(app.id, editForm);
                            setEditingId(null);
                            setEditForm({});
                          }}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditForm({});
                          }}
                          className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => {
                            setEditingId(app.id);
                            setEditForm(app);
                          }}
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onDelete(app.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Analytics Tab Component
function AnalyticsTab({ analytics }: { analytics: Analytics }) {
  const pieData = analytics.statusDistribution.map(s => ({ name: s.status, value: s.count }));
  const COLORS = ['#3B82F6', '#F59E0B', '#8B5CF6', '#FB923C', '#10B981', '#EF4444'];

  const lineData = analytics.monthlyTrends.map(m => ({ month: m.month, applications: m.applications, interviews: m.interviews, offers: m.offers }));

  const barData = analytics.topCompanies.map(c => ({ name: c.name, value: c.count }));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70} fill="#8884d8">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey="interviews" stroke="#8B5CF6" strokeWidth={2} />
                <Line type="monotone" dataKey="offers" stroke="#10B981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Companies</h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Funnel Summary</h3>
          <div className="space-y-4">
            <FunnelStep label="Applications Sent" value={analytics.totalApplications} percentage={100} color="bg-blue-500" />
            <FunnelStep label="Got Response" value={Math.round(analytics.totalApplications * analytics.responseRate / 100)} percentage={analytics.responseRate} color="bg-green-500" />
            <FunnelStep label="Interviews" value={Math.round(analytics.totalApplications * analytics.interviewRate / 100)} percentage={analytics.interviewRate} color="bg-purple-500" />
            <FunnelStep label="Offers" value={Math.round(analytics.totalApplications * analytics.offerRate / 100)} percentage={analytics.offerRate} color="bg-orange-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Add Application Modal Component
function AddApplicationModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void; 
  onAdd: (app: Omit<JobApplication, 'id'>) => void; 
}) {
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    location: '',
    status: 'applied' as const,
    appliedDate: new Date().toISOString().split('T')[0],
    lastUpdate: new Date().toISOString().split('T')[0],
    salary: '',
    jobUrl: '',
    notes: '',
    nextAction: '',
    nextActionDate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Add New Application</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => handleChange('company', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Google"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Position *
              </label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => handleChange('position', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Senior Software Engineer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., San Francisco, CA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="applied">Applied</option>
                <option value="screening">Phone Screen</option>
                <option value="interview">Interview</option>
                <option value="final-round">Final Round</option>
                <option value="offer">Offer</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Applied Date
              </label>
              <input
                type="date"
                value={formData.appliedDate}
                onChange={(e) => handleChange('appliedDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salary Range
              </label>
              <input
                type="text"
                value={formData.salary}
                onChange={(e) => handleChange('salary', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., $120,000 - $150,000"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job URL
            </label>
            <input
              type="url"
              value={formData.jobUrl}
              onChange={(e) => handleChange('jobUrl', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Action
              </label>
              <input
                type="text"
                value={formData.nextAction}
                onChange={(e) => handleChange('nextAction', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Follow up with recruiter"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Action Date
              </label>
              <input
                type="date"
                value={formData.nextActionDate}
                onChange={(e) => handleChange('nextActionDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Any additional notes..."
            />
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Helper Components
function MetricCard({ 
  title, 
  value, 
  subtitle, 
  trend, 
  trendUp, 
  icon 
}: { 
  title: string; 
  value: string | number; 
  subtitle: string; 
  trend: string; 
  trendUp: boolean | null; 
  icon: string; 
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
      <div className="mt-4">
        <p className="text-xs text-gray-600">{subtitle}</p>
        {trendUp !== null && (
          <div className={`flex items-center mt-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
            <span className="text-xs">{trendUp ? '↗' : '↘'} {trend}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FunnelStep({ 
  label, 
  value, 
  percentage, 
  color 
}: { 
  label: string; 
  value: number; 
  percentage: number; 
  color: string; 
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center flex-1">
        <div className="w-32 text-sm font-medium text-gray-700">{label}</div>
        <div className="flex-1 mx-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`${color} h-2 rounded-full transition-all duration-300`} 
              style={{ width: `${percentage}%` }} 
            />
          </div>
        </div>
      </div>
      <div className="text-sm font-medium text-gray-900 w-16 text-right">
        {value} ({percentage}%)
      </div>
    </div>
  );
}

function ImprovementMetric({ 
  label, 
  current, 
  previous, 
  unit, 
  lower = false 
}: { 
  label: string; 
  current: number; 
  previous: number; 
  unit: string; 
  lower?: boolean; 
}) {
  const isImprovement = lower ? current < previous : current > previous;
  const change = Math.abs(current - previous);
  const changePercent = Math.round((change / previous) * 100);

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div>
        <div className="font-medium text-gray-900">{label}</div>
        <div className="text-sm text-gray-600">
          {current}{unit} vs {previous}{unit} last month
        </div>
      </div>
      <div className={`text-sm font-medium ${isImprovement ? 'text-green-600' : 'text-red-600'}`}>
        {isImprovement ? '↗' : '↘'} {changePercent}%
      </div>
    </div>
  );
}