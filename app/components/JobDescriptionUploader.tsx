import { useState } from "react";

interface JobDescription {
  title: string;
  company: string;
  description: string;
  url?: string;
}

interface JobDescriptionUploaderProps {
  onAnalyze: (data: JobDescription) => void;
}

export default function JobDescriptionUploader({ onAnalyze }: JobDescriptionUploaderProps) {
  const [activeTab, setActiveTab] = useState<'paste' | 'url' | 'file'>('paste');
  const [formData, setFormData] = useState<JobDescription>({
    title: '',
    company: '',
    description: '',
    url: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.company && formData.description) {
      onAnalyze(formData);
    }
  };

  const handleInputChange = (field: keyof JobDescription, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('paste')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'paste'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Paste Job Description
            </button>
            <button
              onClick={() => setActiveTab('url')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'url'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              From URL
            </button>
            <button
              onClick={() => setActiveTab('file')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'file'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Upload File
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Job Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Senior Software Engineer"
                  required
                />
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  id="company"
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Google"
                  required
                />
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'paste' && (
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Job Description *
                </label>
                <textarea
                  id="description"
                  rows={12}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Paste the complete job description here..."
                  required
                />
              </div>
            )}

            {activeTab === 'url' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                    Job Posting URL
                  </label>
                  <input
                    type="url"
                    id="url"
                    value={formData.url || ''}
                    onChange={(e) => handleInputChange('url', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://company.com/jobs/123"
                  />
                </div>
                <div>
                  <label htmlFor="description-url" className="block text-sm font-medium text-gray-700 mb-2">
                    Job Description *
                  </label>
                  <textarea
                    id="description-url"
                    rows={8}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Paste or type the job description here..."
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'file' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Job Description File
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                    <div className="space-y-2">
                      <div className="text-gray-400">
                        <span className="text-2xl">📄</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Drop your file here or{' '}
                        <button type="button" className="text-blue-600 hover:text-blue-500">
                          browse files
                        </button>
                      </div>
                      <div className="text-xs text-gray-500">
                        PDF, DOC, DOCX up to 10MB
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="description-file" className="block text-sm font-medium text-gray-700 mb-2">
                    Or paste description here *
                  </label>
                  <textarea
                    id="description-file"
                    rows={6}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Paste the job description here..."
                    required
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={!formData.title || !formData.company || !formData.description}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Analyze Job Match
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}