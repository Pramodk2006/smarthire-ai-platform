import { Link } from "react-router";
import { useEffect } from "react";
import { useAppStore } from "~/lib/store";

export function UnifiedDashboard() {
  const { 
    userProfile, 
    applications, 
    analytics, 
    fetchApplications, 
    isLoading 
  } = useAppStore();

  // Fetch applications on component mount
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Calculate dynamic stats from real data
  const interviewCount = applications.filter(app => 
    ['screening', 'interview', 'final-round'].includes(app.status)
  ).length;

  const responseRate = analytics?.responseRate || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4 text-yellow-300">
            Welcome back, {userProfile.name}!
          </h1>
          <p className="text-xl text-blue-100 mb-8">Let's boost your job search success</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <StatCard 
            title="Resume Score" 
            value={userProfile.resumeScore.toString()} 
            subtitle="Good - can improve"
            color="text-yellow-600"
          />
          <StatCard 
            title="Applications" 
            value={isLoading ? "..." : applications.length.toString()} 
            subtitle="Active applications"
            color="text-blue-600"
          />
          <StatCard 
            title="Interviews" 
            value={isLoading ? "..." : interviewCount.toString()} 
            subtitle="Scheduled"
            color="text-green-600"
          />
          <StatCard 
            title="Response Rate" 
            value={isLoading ? "..." : `${responseRate}%`} 
            subtitle="Above average!"
            color="text-green-600"
          />
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Upload Resume */}
          <ActionCard
            title="Check My Resume"
            description="Get instant feedback and improve your resume score"
            buttonText="Upload Resume"
            buttonLink="/upload"
            color="bg-blue-500"
            icon="DOC"
          />

          {/* Job Match */}
          <ActionCard
            title="Compare to Job"
            description="See how you match against specific job postings"
            buttonText="Compare Jobs"
            buttonLink="/job-comparison"
            color="bg-green-500"
            icon="MATCH"
          />

          {/* Track Applications */}
          <ActionCard
            title="Track Applications" 
            description="Manage your job applications in one place"
            buttonText="View Pipeline"
            buttonLink="/job-tracking"
            color="bg-purple-500"
            icon="TRACK"
          />
        </div>

        {/* This Week's Focus */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">This Week's Focus</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Recommended Actions</h3>
              <div className="space-y-3">
                <ActionItem 
                  text="Follow up on Google application" 
                  urgent={true}
                />
                <ActionItem 
                  text="Complete React certification" 
                  urgent={false}
                />
                <ActionItem 
                  text="Update LinkedIn profile" 
                  urgent={false}
                />
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Learning Progress</h3>
              <ProgressItem 
                title="JavaScript Advanced" 
                progress={75}
                timeLeft="2 weeks left"
              />
              <ProgressItem 
                title="System Design" 
                progress={30}
                timeLeft="6 weeks left"
              />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            <ActivityItem 
              text="Applied to Software Engineer at Microsoft"
              time="2 days ago"
              type="application"
            />
            <ActivityItem 
              text="Completed Python fundamentals course"
              time="3 days ago" 
              type="learning"
            />
            <ActivityItem 
              text="Updated resume with new skills"
              time="1 week ago"
              type="resume"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Simplified component helpers
function StatCard({ title, value, subtitle, color }: {
  title: string;
  value: string;
  subtitle: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="text-center">
        <div className={`text-3xl font-bold ${color} mb-2`}>{value}</div>
        <div className="text-sm font-medium text-gray-900 mb-1">{title}</div>
        <div className="text-xs text-gray-600">{subtitle}</div>
      </div>
    </div>
  );
}

function ActionCard({ title, description, buttonText, buttonLink, color, icon }: {
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  color: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-gray-600 font-semibold text-sm">{icon}</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{description}</p>
        <Link 
          to={buttonLink}
          className={`inline-block px-6 py-3 ${color} text-white rounded-lg hover:opacity-90 transition-opacity`}
        >
          {buttonText}
        </Link>
      </div>
    </div>
  );
}

function ActionItem({ text, urgent }: { text: string; urgent: boolean }) {
  return (
    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
      <div className={`w-3 h-3 rounded-full mr-3 ${urgent ? 'bg-red-500' : 'bg-blue-500'}`}></div>
      <span className="text-gray-700">{text}</span>
      {urgent && <span className="ml-auto text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Urgent</span>}
    </div>
  );
}

function ProgressItem({ title, progress, timeLeft }: { 
  title: string; 
  progress: number; 
  timeLeft: string;
}) {
  return (
    <div className="p-3 bg-gray-50 rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <span className="font-medium text-gray-900">{title}</span>
        <span className="text-sm text-gray-600">{progress}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div 
          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-xs text-gray-600">{timeLeft}</div>
    </div>
  );
}

function ActivityItem({ text, time, type }: { 
  text: string; 
  time: string; 
  type: 'application' | 'learning' | 'resume';
}) {
  const getColor = (type: string) => {
    switch(type) {
      case 'application': return 'bg-blue-500';
      case 'learning': return 'bg-green-500';
      case 'resume': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="flex items-center p-4 border-l-4 border-gray-200">
      <div className={`w-2 h-2 rounded-full mr-4 ${getColor(type)}`}></div>
      <div className="flex-1">
        <span className="text-gray-900">{text}</span>
        <div className="text-sm text-gray-600 mt-1">{time}</div>
      </div>
    </div>
  );
}