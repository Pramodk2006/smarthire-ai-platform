import { useState } from "react";
import JobDescriptionUploader from "~/components/JobDescriptionUploader";

interface SimpleJobDescription {
  title: string;
  company: string;
  description: string;
}

interface SimpleSkillMatch {
  name: string;
  yourLevel: "Strong" | "Basic" | "Missing";
  needed: "Must Have" | "Nice to Have";
  status: "good" | "needs-work" | "missing";
}

interface SimpleAnalysis {
  overallMatch: number;
  matchLevel: "Great Match" | "Good Match" | "Needs Work";
  topStrengths: string[];
  skillsToImprove: SimpleSkillMatch[];
  quickWins: string[];
  timeToReady: string;
}

// Simplified mock analysis
const analyzeJob = async (jobData: SimpleJobDescription): Promise<SimpleAnalysis> => {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return {
    overallMatch: 78,
    matchLevel: "Good Match",
    topStrengths: [
      "Strong Python programming skills",
      "Good machine learning foundation", 
      "Relevant project experience"
    ],
    skillsToImprove: [
      {
        name: "PyTorch",
        yourLevel: "Missing",
        needed: "Must Have",
        status: "missing"
      },
      {
        name: "AWS Cloud",
        yourLevel: "Basic", 
        needed: "Must Have",
        status: "needs-work"
      },
      {
        name: "Deep Learning",
        yourLevel: "Basic",
        needed: "Nice to Have", 
        status: "needs-work"
      }
    ],
    quickWins: [
      "Complete a PyTorch tutorial (2 weeks)",
      "Get AWS basics certification (1 month)",
      "Build one deep learning project (3 weeks)"
    ],
    timeToReady: "2-3 months"
  };
};

export default function JobComparisonRoute() {
  const [jobData, setJobData] = useState<SimpleJobDescription | null>(null);
  const [analysis, setAnalysis] = useState<SimpleAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async (data: SimpleJobDescription) => {
    setJobData(data);
    setIsAnalyzing(true);
    
    try {
      const result = await analyzeJob(data);
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setJobData(null);
    setAnalysis(null);
    setIsAnalyzing(false);
  };

  // Loading state
  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing Job Match...</h2>
          <p className="text-gray-600">This will take a moment</p>
        </div>
      </div>
    );
  }

  // Results state
  if (analysis && jobData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Match Results</h1>
            <p className="text-gray-600">{jobData.title} at {jobData.company}</p>
          </div>

          {/* Overall Match Score */}
          <div className="bg-white rounded-xl shadow-sm border p-8 mb-8 text-center">
            <div className="mb-4">
              <div className="text-6xl font-bold text-blue-600 mb-2">{analysis.overallMatch}%</div>
              <div className="text-xl text-gray-900 font-semibold">{analysis.matchLevel}</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-1000"
                style={{ width: `${analysis.overallMatch}%` }}
              />
            </div>
            <p className="text-gray-600">
              With some focused learning, you could be ready in <strong>{analysis.timeToReady}</strong>
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Your Strengths */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <h3 className="text-lg font-semibold text-gray-900">Your Strengths</h3>
              </div>
              <ul className="space-y-3">
                {analysis.topStrengths.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-500 mr-2 mt-1">✓</span>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Skills to Improve */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                <h3 className="text-lg font-semibold text-gray-900">Skills to Improve</h3>
              </div>
              <div className="space-y-4">
                {analysis.skillsToImprove.map((skill, index) => (
                  <div key={index} className="border-l-4 border-orange-200 pl-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-gray-900">{skill.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        skill.needed === "Must Have" 
                          ? "bg-red-100 text-red-700" 
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {skill.needed}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Your level: <span className="font-medium">{skill.yourLevel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Wins */}
          <div className="bg-blue-50 rounded-xl border border-blue-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">Quick Wins - Start Here!</h3>
            <div className="grid gap-4">
              {analysis.quickWins.map((win, index) => (
                <div key={index} className="flex items-center bg-white rounded-lg p-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-4">
                    {index + 1}
                  </div>
                  <span className="text-gray-700">{win}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button 
              onClick={reset}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Analyze Another Job
            </button>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Start Learning Plan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Initial upload state
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Compare Your Resume to a Job</h1>
          <p className="text-gray-600">See how well you match and what to improve</p>
        </div>
        <JobDescriptionUploader onAnalyze={handleAnalyze} />
      </div>
    </div>
  );
}