import { cn } from "~/lib/utils";
import { Link } from "react-router";

interface SkillGapDashboardProps {
  skillAnalysis: SkillAnalysis;
  jobDescription: JobDescription;
  className?: string;
}

const MatchScoreCircle = ({ score, size = "large" }: { score: number; size?: "small" | "large" }) => {
  const radius = size === "large" ? 45 : 35;
  const strokeWidth = size === "large" ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = (score: number) => {
    if (score >= 80) return "#10b981"; // green
    if (score >= 60) return "#f59e0b"; // yellow
    return "#ef4444"; // red
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg 
        width={radius * 2 + strokeWidth * 2} 
        height={radius * 2 + strokeWidth * 2}
        className="transform -rotate-90"
      >
        <circle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn(
          "font-bold",
          size === "large" ? "text-2xl" : "text-lg"
        )}>
          {score}%
        </span>
      </div>
    </div>
  );
};

const SkillMatchCard = ({ match }: { match: SkillMatch }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'strong-match': return 'bg-green-50 border-green-200 text-green-800';
      case 'partial-match': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'weak-match': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'missing': return 'bg-red-50 border-red-200 text-red-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'strong-match': return 'STRONG';
      case 'partial-match': return 'PARTIAL';
      case 'weak-match': return 'WEAK';
      case 'missing': return 'MISSING';
      default: return 'UNKNOWN';
    }
  };

  return (
    <div className={cn(
      "p-4 rounded-lg border-2 transition-all hover:shadow-md",
      getStatusColor(match.status)
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-100 text-slate-700">{getStatusIcon(match.status)}</span>
          <h3 className="font-semibold">{match.skill}</h3>
        </div>
        <MatchScoreCircle score={match.match} size="small" />
      </div>
      <div className="text-sm opacity-75 mb-3">
        Category: {match.category}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="font-medium">Your Level:</span>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${match.resumeStrength}%` }}
            />
          </div>
        </div>
        <div>
          <span className="font-medium">Job Requirement:</span>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div 
              className="bg-purple-500 h-2 rounded-full transition-all"
              style={{ width: `${match.jobRequirement}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const SkillGapCard = ({ gap }: { gap: SkillGap }) => {
  const getPriorityColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'bg-red-100 border-red-300 text-red-800';
      case 'important': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'nice-to-have': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getPriorityIcon = (importance: string) => {
    switch (importance) {
      case 'critical': return 'URGENT';
      case 'important': return 'HIGH';
      case 'nice-to-have': return 'LOW';
      default: return 'REVIEW';
    }
  };

  return (
    <div className={cn(
      "p-6 rounded-xl border-2 transition-all hover:shadow-lg cursor-pointer",
      getPriorityColor(gap.importance)
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getPriorityIcon(gap.importance)}</span>
          <div>
            <h3 className="text-lg font-bold">{gap.skill}</h3>
            <p className="text-sm opacity-75 capitalize">{gap.category} • {gap.importance}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium">Priority</div>
          <div className="text-2xl font-bold">#{gap.priority}</div>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium">Learning Path:</span>
          <span className="text-xs bg-white bg-opacity-50 px-2 py-1 rounded-full">
            {gap.learningPath.estimatedTime}
          </span>
          <span className={cn(
            "text-xs px-2 py-1 rounded-full capitalize",
            gap.learningPath.difficulty === 'beginner' ? 'bg-green-200 text-green-800' :
            gap.learningPath.difficulty === 'intermediate' ? 'bg-yellow-200 text-yellow-800' :
            'bg-red-200 text-red-800'
          )}>
            {gap.learningPath.difficulty}
          </span>
        </div>
        <div className="text-sm space-y-1">
          {gap.learningPath.milestones.slice(0, 2).map((milestone, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-current rounded-full opacity-60"></span>
              {milestone}
            </div>
          ))}
          {gap.learningPath.milestones.length > 2 && (
            <div className="text-xs opacity-60">
              +{gap.learningPath.milestones.length - 2} more steps
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="text-sm">
          <span className="font-medium">{gap.learningPath.resources.length}</span> resources available
        </div>
        <button className="text-sm font-medium underline hover:no-underline">
          Start Learning →
        </button>
      </div>
    </div>
  );
};

const RecommendationCard = ({ rec }: { rec: SkillRecommendation }) => {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'upskill': return 'LEARN';
      case 'highlight': return 'SHOW';
      case 'certify': return 'CERT';
      case 'experience': return 'WORK';
      default: return 'IDEA';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  return (
    <div className={cn(
      "p-4 rounded-lg border-l-4 transition-all hover:shadow-md",
      getPriorityColor(rec.priority)
    )}>
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0">{getTypeIcon(rec.type)}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold">{rec.skill}</h4>
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full font-medium",
              rec.priority === 'high' ? 'bg-red-200 text-red-800' :
              rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
              'bg-green-200 text-green-800'
            )}>
              {rec.priority} priority
            </span>
          </div>
          <p className="text-sm text-gray-700 mb-2">{rec.impact}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">⏱️ {rec.timeframe}</span>
            <span className="text-xs text-gray-500">
              {rec.resources.length} resources
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const RoleReadinessGauge = ({ roleMatch }: { roleMatch: RoleMatch }) => {
  const getReadinessColor = (readiness: string) => {
    switch (readiness) {
      case 'ready': return 'text-green-600';
      case 'nearly-ready': return 'text-yellow-600';
      case 'needs-development': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getReadinessIcon = (readiness: string) => {
    switch (readiness) {
      case 'ready': return 'READY';
      case 'nearly-ready': return 'CLOSE';
      case 'needs-development': return 'DEVELOP';
      default: return 'ANALYZE';
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">{getReadinessIcon(roleMatch.readiness)}</div>
        <h3 className="text-xl font-bold mb-1">Role Readiness</h3>
        <p className={cn("text-lg font-semibold capitalize", getReadinessColor(roleMatch.readiness))}>
          {roleMatch.readiness.replace('-', ' ')}
        </p>
      </div>

      <div className="space-y-4">
        {[
          { label: 'Title Match', score: roleMatch.title },
          { label: 'Experience', score: roleMatch.experience },
          { label: 'Education', score: roleMatch.education },
          { label: 'Overall', score: roleMatch.overall }
        ].map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-sm font-medium">{item.label}</span>
            <div className="flex items-center gap-2">
              <div className="w-20 bg-gray-200 rounded-full h-2">
                <div 
                  className={cn(
                    "h-2 rounded-full transition-all",
                    item.score >= 80 ? 'bg-green-500' :
                    item.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  )}
                  style={{ width: `${item.score}%` }}
                />
              </div>
              <span className="text-sm font-medium w-8 text-right">{item.score}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SkillGapDashboard = ({ skillAnalysis, jobDescription, className }: SkillGapDashboardProps) => {
  const strongMatches = skillAnalysis.skillMatches.filter(m => m.status === 'strong-match');
  const criticalGaps = skillAnalysis.skillGaps.filter(g => g.importance === 'critical');
  const highPriorityRecs = skillAnalysis.recommendations.filter(r => r.priority === 'high');

  return (
    <div className={cn("space-y-8", className)}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Skill Gap Analysis
            </h1>
            <p className="text-blue-100 text-lg">
              {jobDescription.title} at {jobDescription.company}
            </p>
          </div>
          <div className="text-center">
            <MatchScoreCircle score={skillAnalysis.overallMatch} />
            <p className="mt-2 font-medium">Overall Match</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
            <div className="w-6 h-6 bg-green-500 rounded-full"></div>
          </div>
          <div className="text-2xl font-bold text-green-600">{strongMatches.length}</div>
          <div className="text-sm text-gray-600">Strong Matches</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-red-100 rounded-full flex items-center justify-center">
            <div className="text-red-600 font-bold text-sm">!</div>
          </div>
          <div className="text-2xl font-bold text-red-600">{criticalGaps.length}</div>
          <div className="text-sm text-gray-600">Critical Gaps</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-yellow-100 rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-yellow-500 rotate-45"></div>
          </div>
          <div className="text-2xl font-bold text-yellow-600">{highPriorityRecs.length}</div>
          <div className="text-sm text-gray-600">High Priority Actions</div>
        </div>
        <RoleReadinessGauge roleMatch={skillAnalysis.roleMatch} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skill Matches */}
        <div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">✓</span>
                Skill Matches
              </h2>
              <span className="text-sm text-gray-500">
                {skillAnalysis.skillMatches.length} skills analyzed
              </span>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {skillAnalysis.skillMatches.map((match, index) => (
                <SkillMatchCard key={index} match={match} />
              ))}
            </div>
          </div>
        </div>

        {/* Skill Gaps */}
        <div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">!</span>
                Priority Skill Gaps
              </h2>
              <Link 
                to="/learning-resources"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View All Resources →
              </Link>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {skillAnalysis.skillGaps
                .sort((a, b) => a.priority - b.priority)
                .slice(0, 5)
                .map((gap, index) => (
                  <SkillGapCard key={index} gap={gap} />
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs">R</span>
          Personalized Recommendations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skillAnalysis.recommendations
            .sort((a, b) => {
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              return priorityOrder[b.priority] - priorityOrder[a.priority];
            })
            .map((rec, index) => (
              <RecommendationCard key={index} rec={rec} />
            ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-center">
        <Link
          to="/learning-resources"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg flex items-center gap-2"
        >
          <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xs">L</span>
          Start Learning
        </Link>
        <button className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg flex items-center gap-2">
          <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xs">T</span>
          Track Applications
        </button>
        <button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-xl font-medium transition-colors shadow-lg flex items-center gap-2">
          <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xs">AI</span>
          Get AI Mentorship
        </button>
      </div>
    </div>
  );
};

export default SkillGapDashboard;