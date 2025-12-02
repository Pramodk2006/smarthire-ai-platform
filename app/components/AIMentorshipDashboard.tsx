import { useState, useEffect } from "react";
import { cn } from "~/lib/utils";

// Types and Interfaces
interface UserProfile {
  name: string;
  currentRole: string;
  targetRole: string;
  experience: number;
  level: number;
  xp: number;
  xpToNext: number;
  streak: number;
  totalDays: number;
  badges: Badge[];
  strengths: string[];
  improvementAreas: string[];
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  earnedDate?: Date;
}

interface PersonalizedGoal {
  id: string;
  title: string;
  description: string;
  category: 'skill' | 'career' | 'networking' | 'certification';
  priority: 'high' | 'medium' | 'low';
  progress: number;
  targetDate: Date;
  status: 'not-started' | 'in-progress' | 'completed';
  tasks: GoalTask[];
  xpReward: number;
}

interface GoalTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  xpReward: number;
  estimatedTime: string;
}

interface LearningResource {
  id: string;
  title: string;
  type: 'video' | 'course' | 'article' | 'practice';
  provider: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  url: string;
  tags: string[];
  recommended: boolean;
}

interface CalendarDay {
  date: Date;
  hasActivity: boolean;
  xpEarned: number;
  streak: boolean;
  tasks: { title: string; completed: boolean }[];
}

interface DailyTip {
  id: string;
  category: 'motivation' | 'career' | 'skill' | 'productivity';
  title: string;
  content: string;
  author?: string;
}

interface PlannerTask {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  completed: boolean;
  dueDate: Date;
  estimatedTime: string;
  xpReward: number;
}

// Mock data - in real app, this would come from user's resume analysis and preferences
const mockUserProfile: UserProfile = {
  name: "Alex Thompson",
  currentRole: "Junior Frontend Developer",
  targetRole: "Senior Full-Stack Developer",
  experience: 2,
  level: 12,
  xp: 2340,
  xpToNext: 660,
  streak: 15,
  totalDays: 89,
  badges: [
    { id: '1', name: 'Learning Streak', description: '7 days consecutive learning', icon: '🔥', color: 'bg-orange-500', earned: true, earnedDate: new Date('2024-11-05') },
    { id: '2', name: 'Skill Builder', description: 'Completed 5 skill assessments', icon: '🛠️', color: 'bg-blue-500', earned: true },
    { id: '3', name: 'Goal Crusher', description: 'Completed first major goal', icon: '🎯', color: 'bg-green-500', earned: false },
    { id: '4', name: 'Knowledge Seeker', description: 'Watched 50 learning videos', icon: '📚', color: 'bg-purple-500', earned: false }
  ],
  strengths: ["React", "JavaScript", "CSS", "Problem Solving"],
  improvementAreas: ["Node.js", "System Design", "Database Management", "DevOps"]
};

const mockPersonalizedGoals: PersonalizedGoal[] = [
  {
    id: '1',
    title: 'Master Backend Development',
    description: 'Learn Node.js, Express, and database management to become full-stack',
    category: 'skill',
    priority: 'high',
    progress: 35,
    targetDate: new Date('2025-03-15'),
    status: 'in-progress',
    xpReward: 500,
    tasks: [
      { id: '1a', title: 'Complete Node.js Fundamentals Course', description: 'Learn basic Node.js concepts', completed: true, xpReward: 100, estimatedTime: '2 weeks' },
      { id: '1b', title: 'Build REST API with Express', description: 'Create a complete API project', completed: false, xpReward: 150, estimatedTime: '1 week' },
      { id: '1c', title: 'Learn Database Design', description: 'Master SQL and NoSQL databases', completed: false, xpReward: 120, estimatedTime: '3 weeks' },
      { id: '1d', title: 'Deploy Full-Stack Application', description: 'Deploy to cloud platform', completed: false, xpReward: 130, estimatedTime: '1 week' }
    ]
  },
  {
    id: '2',
    title: 'Build Professional Network',
    description: 'Connect with 50 industry professionals and join tech communities',
    category: 'networking',
    priority: 'medium',
    progress: 60,
    targetDate: new Date('2025-02-28'),
    status: 'in-progress',
    xpReward: 300,
    tasks: [
      { id: '2a', title: 'Optimize LinkedIn Profile', description: 'Professional headshot and compelling summary', completed: true, xpReward: 50, estimatedTime: '2 hours' },
      { id: '2b', title: 'Join 5 Tech Communities', description: 'Active participation in Discord/Slack communities', completed: true, xpReward: 75, estimatedTime: '1 week' },
      { id: '2c', title: 'Attend 3 Virtual Meetups', description: 'Network at tech events', completed: false, xpReward: 100, estimatedTime: '1 month' },
      { id: '2d', title: 'Reach out to 20 Professionals', description: 'Send personalized connection requests', completed: false, xpReward: 75, estimatedTime: '2 weeks' }
    ]
  }
];

const mockLearningResources: LearningResource[] = [
  // Trending Now - Real YouTube Videos and Courses
  {
    id: '1',
    title: 'Node.js Tutorial for Beginners: Learn Node in 1 Hour',
    type: 'video',
    provider: 'Programming with Mosh',
    duration: '1h 8m',
    difficulty: 'beginner',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=TlB_eWDSMt4',
    tags: ['Node.js', 'JavaScript', 'Backend', 'Tutorial'],
    recommended: true
  },
  {
    id: '2',
    title: 'System Design Interview Course - Complete Guide',
    type: 'video',
    provider: 'Gaurav Sen',
    duration: '12h 30m',
    difficulty: 'advanced',
    rating: 4.8,
    url: 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX',
    tags: ['System Design', 'Interviews', 'Architecture', 'Scalability'],
    recommended: true
  },
  {
    id: '3',
    title: 'React JS - React Tutorial for Beginners',
    type: 'video',
    provider: 'Programming with Mosh',
    duration: '1h 48m',
    difficulty: 'beginner',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=Ke90Tje7VS0',
    tags: ['React', 'JavaScript', 'Frontend', 'Components'],
    recommended: true
  },
  {
    id: '4',
    title: 'JavaScript Full Course (2024) - Beginner to Pro',
    type: 'video',
    provider: 'SuperSimpleDev',
    duration: '17h 42m',
    difficulty: 'beginner',
    rating: 4.8,
    url: 'https://www.youtube.com/watch?v=EerdGm-ehJQ',
    tags: ['JavaScript', 'Programming', 'Web Development', 'Fundamentals'],
    recommended: true
  },

  // Backend Development - Real YouTube Content
  {
    id: '5',
    title: 'Microservices Tutorial for Beginners',
    type: 'video',
    provider: 'TechWorld with Nana',
    duration: '1h 43m',
    difficulty: 'intermediate',
    rating: 4.7,
    url: 'https://www.youtube.com/watch?v=rv4LlmLmVWk',
    tags: ['Microservices', 'Architecture', 'Docker', 'Kubernetes'],
    recommended: false
  },
  {
    id: '6',
    title: 'Database Design Course - Learn how to design and plan a database for beginners',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '8h 52m',
    difficulty: 'beginner',
    rating: 4.6,
    url: 'https://www.youtube.com/watch?v=ztHopE5Wnpc',
    tags: ['Database', 'SQL', 'Design', 'Normalization'],
    recommended: false
  },
  {
    id: '7',
    title: 'REST API Tutorial - How to build a REST API with Node.js and Express',
    type: 'video',
    provider: 'Academind',
    duration: '5h 18m',
    difficulty: 'intermediate',
    rating: 4.7,
    url: 'https://www.youtube.com/watch?v=0oXYLzuucwE',
    tags: ['REST API', 'Node.js', 'Express', 'Backend'],
    recommended: false
  },

  // Frontend Development - Real YouTube Content
  {
    id: '8',
    title: 'CSS Grid Tutorial - Learn CSS Grid in 20 Minutes',
    type: 'video',
    provider: 'Web Dev Simplified',
    duration: '20m',
    difficulty: 'intermediate',
    rating: 4.8,
    url: 'https://www.youtube.com/watch?v=9zBsdzdE4sM',
    tags: ['CSS', 'Grid', 'Layout', 'Frontend'],
    recommended: false
  },
  {
    id: '9',
    title: 'TypeScript Course for Beginners 2024',
    type: 'video',
    provider: 'Programming with Mosh',
    duration: '5h 2m',
    difficulty: 'beginner',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=d56mG7DezGs',
    tags: ['TypeScript', 'JavaScript', 'Types', 'Programming'],
    recommended: false
  },
  {
    id: '10',
    title: 'Vue.js Course for Beginners [2024 Tutorial]',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '4h 17m',
    difficulty: 'beginner',
    rating: 4.6,
    url: 'https://www.youtube.com/watch?v=FXpIoQ_rT_c',
    tags: ['Vue.js', 'Frontend', 'JavaScript', 'Framework'],
    recommended: false
  },

  // DevOps & Tools - Real YouTube Content
  {
    id: '11',
    title: 'Docker Tutorial for Beginners [FULL COURSE in 3 Hours]',
    type: 'video',
    provider: 'TechWorld with Nana',
    duration: '3h 10m',
    difficulty: 'beginner',
    rating: 4.8,
    url: 'https://www.youtube.com/watch?v=3c-iBn73dDE',
    tags: ['Docker', 'Containers', 'DevOps', 'Deployment'],
    recommended: false
  },
  {
    id: '12',
    title: 'AWS Tutorial for Beginners [2024] - Learn AWS in 10 Hours',
    type: 'video',
    provider: 'Simplilearn',
    duration: '10h 35m',
    difficulty: 'beginner',
    rating: 4.5,
    url: 'https://www.youtube.com/watch?v=k1RI5locZE4',
    tags: ['AWS', 'Cloud', 'Infrastructure', 'DevOps'],
    recommended: false
  },
  {
    id: '13',
    title: 'Git and GitHub for Beginners - Crash Course',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '1h 8m',
    difficulty: 'beginner',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=RGOj5yH7evk',
    tags: ['Git', 'GitHub', 'Version Control', 'Collaboration'],
    recommended: false
  },

  // Career Development - Real Content
  {
    id: '14',
    title: 'How to: Work at Google — Example Coding/Engineering Interview',
    type: 'video',
    provider: 'Life at Google',
    duration: '27m',
    difficulty: 'advanced',
    rating: 4.7,
    url: 'https://www.youtube.com/watch?v=XKu_SEDAykw',
    tags: ['Interviews', 'Google', 'Coding', 'Algorithms'],
    recommended: false
  },
  {
    id: '15',
    title: 'How to Build Your Developer Brand and Get Hired',
    type: 'video',
    provider: 'Traversy Media',
    duration: '35m',
    difficulty: 'beginner',
    rating: 4.6,
    url: 'https://www.youtube.com/watch?v=ESOaDiv3lXs',
    tags: ['Career', 'Personal Brand', 'Portfolio', 'Job Search'],
    recommended: false
  },

  // Additional High-Quality Content
  {
    id: '16',
    title: 'Full Stack Web Development for Beginners (Full Course on HTML, CSS, JavaScript, Node.js, MongoDB)',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '7h 6m',
    difficulty: 'beginner',
    rating: 4.8,
    url: 'https://www.youtube.com/watch?v=nu_pCVPKzTk',
    tags: ['Full-Stack', 'HTML', 'CSS', 'JavaScript', 'MongoDB'],
    recommended: true
  },
  {
    id: '17',
    title: 'Python for Everybody - Full University Python Course',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '13h 20m',
    difficulty: 'beginner',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=8DvywoWv6fI',
    tags: ['Python', 'Programming', 'Data Science', 'Fundamentals'],
    recommended: false
  },
  {
    id: '18',
    title: 'Data Structures and Algorithms Course - Complete Computer Science Tutorial',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '8h 2m',
    difficulty: 'intermediate',
    rating: 4.8,
    url: 'https://www.youtube.com/watch?v=8hly31xKli0',
    tags: ['Data Structures', 'Algorithms', 'Computer Science', 'Programming'],
    recommended: false
  },
  {
    id: '19',
    title: 'Machine Learning Course for Beginners',
    type: 'video',
    provider: 'freeCodeCamp',
    duration: '20h 0m',
    difficulty: 'intermediate',
    rating: 4.7,
    url: 'https://www.youtube.com/watch?v=NWONeJKn6kc',
    tags: ['Machine Learning', 'AI', 'Python', 'Data Science'],
    recommended: false
  },
  {
    id: '20',
    title: 'JavaScript Algorithms and Data Structures Masterclass',
    type: 'video',
    provider: 'Colt Steele',
    duration: '22h 0m',
    difficulty: 'advanced',
    rating: 4.9,
    url: 'https://www.youtube.com/watch?v=t2CEgPsws3U',
    tags: ['JavaScript', 'Algorithms', 'Data Structures', 'Problem Solving'],
    recommended: false
  }
];

const dailyTips: DailyTip[] = [
  {
    id: '1',
    category: 'motivation',
    title: 'Start Small, Think Big',
    content: 'Every expert was once a beginner. Focus on consistent daily progress rather than perfection.',
    author: 'Robin Sharma'
  },
  {
    id: '2',
    category: 'career',
    title: 'Network Effectively',
    content: 'Your network is your net worth. Spend 30 minutes daily connecting with industry professionals.',
  },
  {
    id: '3',
    category: 'skill',
    title: 'Practice Daily',
    content: 'Code every day, even if it\'s just for 15 minutes. Consistency beats intensity.',
  }
];

export function AIMentorshipDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'goals' | 'learning' | 'calendar' | 'planner'>('overview');
  const [userProfile, setUserProfile] = useState<UserProfile>(mockUserProfile);
  const [personalizedGoals, setPersonalizedGoals] = useState<PersonalizedGoal[]>(mockPersonalizedGoals);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [todaysTip, setTodaysTip] = useState<DailyTip>(dailyTips[0]);

  // Generate calendar data for streak visualization
  const generateCalendarData = (): CalendarDay[] => {
    const days: CalendarDay[] = [];
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayNum = d.getDate();
      const hasActivity = Math.random() > 0.3; // Mock activity data
      const isStreak = dayNum <= today.getDate() && dayNum > (today.getDate() - userProfile.streak);
      
      days.push({
        date: new Date(d),
        hasActivity,
        xpEarned: hasActivity ? Math.floor(Math.random() * 100) + 20 : 0,
        streak: isStreak,
        tasks: hasActivity ? [
          { title: 'Coding Practice', completed: true },
          { title: 'Read Tech Article', completed: Math.random() > 0.5 }
        ] : []
      });
    }
    return days;
  };

  const [calendarData, setCalendarData] = useState<CalendarDay[]>(generateCalendarData());

  const getLevelProgress = () => {
    return (userProfile.xp / (userProfile.xp + userProfile.xpToNext)) * 100;
  };

  const handleGoalUpdate = (goalId: string, taskId: string) => {
    setPersonalizedGoals(prev => prev.map(goal => 
      goal.id === goalId 
        ? { ...goal, tasks: goal.tasks.map(task => 
            task.id === taskId ? { ...task, completed: !task.completed } : task
          )}
        : goal
    ));
    // Award XP when task is completed
    const goal = personalizedGoals.find(g => g.id === goalId);
    const task = goal?.tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      setUserProfile(prev => ({ ...prev, xp: prev.xp + task.xpReward }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with User Profile */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                {userProfile.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-bold">Welcome back, {userProfile.name}!</h1>
                <p className="text-blue-100 mt-1">
                  {userProfile.currentRole} → {userProfile.targetRole}
                </p>
                <div className="flex items-center space-x-4 mt-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">🔥</span>
                    <span className="font-semibold">{userProfile.streak} day streak</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">⭐</span>
                    <span className="font-semibold">Level {userProfile.level}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Level Progress */}
            <div className="text-right">
              <div className="text-sm text-blue-100 mb-2">Level Progress</div>
              <div className="w-48 bg-white/20 rounded-full h-3 mb-2">
                <div 
                  className="bg-white h-3 rounded-full transition-all duration-700"
                  style={{ width: `${getLevelProgress()}%` }}
                />
              </div>
              <div className="text-sm">{userProfile.xp} / {userProfile.xp + userProfile.xpToNext} XP</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-white rounded-xl p-1 mb-8">
          {[
            { id: 'overview', label: 'Overview', icon: '🏠' },
            { id: 'goals', label: 'My Goals', icon: '🎯' },
            { id: 'learning', label: 'Learning', icon: '📚' },
            { id: 'calendar', label: 'Calendar', icon: '📅' },
            { id: 'planner', label: 'Planner', icon: '📋' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all",
                activeTab === tab.id 
                  ? "bg-blue-500 text-white shadow-lg" 
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <OverviewTab 
            userProfile={userProfile} 
            personalizedGoals={personalizedGoals}
            todaysTip={todaysTip}
            onGoalUpdate={handleGoalUpdate}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsTab 
            personalizedGoals={personalizedGoals}
            onGoalUpdate={handleGoalUpdate}
          />
        )}

        {activeTab === 'learning' && (
          <LearningTab learningResources={mockLearningResources} userProfile={userProfile} />
        )}

        {activeTab === 'calendar' && (
          <CalendarTab calendarData={calendarData} userProfile={userProfile} />
        )}

        {activeTab === 'planner' && (
          <PlannerTab />
        )}
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ 
  userProfile, 
  personalizedGoals, 
  todaysTip,
  onGoalUpdate 
}: {
  userProfile: UserProfile;
  personalizedGoals: PersonalizedGoal[];
  todaysTip: DailyTip;
  onGoalUpdate: (goalId: string, taskId: string) => void;
}) {
  const activeGoals = personalizedGoals.filter(g => g.status === 'in-progress');
  const completedTasks = personalizedGoals.reduce((acc, goal) => 
    acc + goal.tasks.filter(task => task.completed).length, 0
  );
  const totalTasks = personalizedGoals.reduce((acc, goal) => acc + goal.tasks.length, 0);

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl mb-2">🎯</div>
          <div className="text-2xl font-bold text-gray-900">{activeGoals.length}</div>
          <div className="text-sm text-gray-600">Active Goals</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-2xl font-bold text-gray-900">{completedTasks}/{totalTasks}</div>
          <div className="text-sm text-gray-600">Tasks Completed</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl mb-2">📚</div>
          <div className="text-2xl font-bold text-gray-900">{mockLearningResources.length}</div>
          <div className="text-sm text-gray-600">Learning Resources</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl mb-2">🏆</div>
          <div className="text-2xl font-bold text-gray-900">{userProfile.badges.filter(b => b.earned).length}</div>
          <div className="text-sm text-gray-600">Badges Earned</div>
        </div>
      </div>

      {/* Daily Tip */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-3">
          <span className="text-2xl">💡</span>
          <h3 className="text-xl font-bold">Today's Tip</h3>
        </div>
        <h4 className="text-lg font-semibold mb-2">{todaysTip.title}</h4>
        <p className="text-yellow-100">{todaysTip.content}</p>
        {todaysTip.author && (
          <p className="text-yellow-200 text-sm mt-2">— {todaysTip.author}</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Next Steps */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <span className="mr-2">🚀</span>
            What to do next
          </h3>
          <div className="space-y-3">
            {activeGoals.slice(0, 2).map(goal => {
              const nextTask = goal.tasks.find(task => !task.completed);
              return nextTask ? (
                <div key={goal.id} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="font-medium text-blue-900">{nextTask.title}</div>
                  <div className="text-sm text-blue-700 mt-1">{nextTask.description}</div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-blue-600">+{nextTask.xpReward} XP</span>
                    <button
                      onClick={() => onGoalUpdate(goal.id, nextTask.id)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                    >
                      Mark Complete
                    </button>
                  </div>
                </div>
              ) : null;
            })}
          </div>
        </div>

        {/* Badges */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <span className="mr-2">🏆</span>
            Your Badges
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {userProfile.badges.map(badge => (
              <div 
                key={badge.id}
                className={cn(
                  "p-3 rounded-lg text-center border-2 transition-all",
                  badge.earned 
                    ? "border-green-200 bg-green-50" 
                    : "border-gray-200 bg-gray-50 opacity-60"
                )}
              >
                <div className="text-2xl mb-1">{badge.icon}</div>
                <div className="text-sm font-medium">{badge.name}</div>
                <div className="text-xs text-gray-600 mt-1">{badge.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Goals Tab Component  
function GoalsTab({ 
  personalizedGoals, 
  onGoalUpdate 
}: {
  personalizedGoals: PersonalizedGoal[];
  onGoalUpdate: (goalId: string, taskId: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Your Personalized Goals</h2>
        <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
          Add New Goal
        </button>
      </div>

      <div className="space-y-6">
        {personalizedGoals.map(goal => (
          <div key={goal.id} className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{goal.title}</h3>
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium",
                    goal.priority === 'high' ? 'bg-red-100 text-red-800' :
                    goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  )}>
                    {goal.priority} priority
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{goal.description}</p>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress</span>
                    <span>{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-700"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="text-right ml-6">
                <div className="text-sm text-gray-500">Target Date</div>
                <div className="font-medium">{goal.targetDate.toLocaleDateString()}</div>
                <div className="text-sm text-blue-600 mt-2">+{goal.xpReward} XP</div>
              </div>
            </div>

            {/* Tasks */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Tasks:</h4>
              {goal.tasks.map(task => (
                <div 
                  key={task.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border",
                    task.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => onGoalUpdate(goal.id, task.id)}
                      className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center",
                        task.completed 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-gray-300 hover:border-blue-500'
                      )}
                    >
                      {task.completed && '✓'}
                    </button>
                    <div>
                      <div className={cn(
                        "font-medium",
                        task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                      )}>
                        {task.title}
                      </div>
                      <div className="text-sm text-gray-600">{task.description}</div>
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div className="text-blue-600">+{task.xpReward} XP</div>
                    <div className="text-gray-500">{task.estimatedTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Learning Tab Component - Netflix Style
function LearningTab({ 
  learningResources, 
  userProfile 
}: {
  learningResources: LearningResource[];
  userProfile: UserProfile;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('trending');
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // Organize resources by categories like Netflix
  const categories = {
    trending: {
      title: 'Trending Now',
      description: 'Popular courses this week',
      items: learningResources.filter(r => r.recommended)
    },
    backend: {
      title: 'Backend Development',
      description: 'Server-side programming and APIs',
      items: learningResources.filter(r => r.tags.some(tag => 
        ['Node.js', 'Backend', 'API', 'Database', 'Microservices'].includes(tag)
      ))
    },
    frontend: {
      title: 'Frontend Development', 
      description: 'UI/UX and client-side programming',
      items: learningResources.filter(r => r.tags.some(tag => 
        ['React', 'Frontend', 'CSS', 'JavaScript', 'Vue.js', 'TypeScript'].includes(tag)
      ))
    },
    devops: {
      title: 'DevOps & Cloud',
      description: 'Deployment, containers, and cloud services',
      items: learningResources.filter(r => r.tags.some(tag => 
        ['Docker', 'AWS', 'Cloud', 'DevOps', 'Git'].includes(tag)
      ))
    },
    career: {
      title: 'Career Development',
      description: 'Interview prep and professional growth',
      items: learningResources.filter(r => r.tags.some(tag => 
        ['Interviews', 'Career', 'System Design', 'Algorithms'].includes(tag)
      ))
    }
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      video: '🎥',
      course: '📚', 
      article: '📄',
      practice: '💻'
    };
    return icons[type as keyof typeof icons] || '📖';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      beginner: 'bg-green-500',
      intermediate: 'bg-yellow-500', 
      advanced: 'bg-red-500'
    };
    return colors[difficulty as keyof typeof colors] || 'bg-gray-500';
  };

  const ResourceCard = ({ resource, size = 'normal' }: { resource: LearningResource; size?: 'normal' | 'large' }) => (
    <div 
      className={cn(
        "relative rounded-lg overflow-hidden cursor-pointer transition-all duration-300 group",
        size === 'large' ? 'aspect-video' : 'aspect-[3/4]',
        "hover:scale-105 hover:z-10"
      )}
      onMouseEnter={() => setHoveredItem(resource.id)}
      onMouseLeave={() => setHoveredItem(null)}
    >
      {/* Thumbnail Background */}
      <div className={cn(
        "w-full h-full bg-gradient-to-br flex items-center justify-center text-white relative",
        resource.recommended 
          ? "from-purple-600 to-blue-600" 
          : "from-gray-600 to-gray-800"
      )}>
        <div className="text-center">
          <div className="text-4xl mb-2">{getTypeIcon(resource.type)}</div>
          <div className="text-sm opacity-75">{resource.provider}</div>
        </div>
        
        {/* Overlay on hover */}
        {hoveredItem === resource.id && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white text-black rounded-full p-3 hover:bg-gray-100 transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
          <span>⭐</span>
          <span>{resource.rating}</span>
        </div>

        {/* Difficulty Badge */}
        <div className={cn(
          "absolute top-2 left-2 text-white text-xs px-2 py-1 rounded",
          getDifficultyColor(resource.difficulty)
        )}>
          {resource.difficulty}
        </div>

        {/* Recommended Badge */}
        {resource.recommended && (
          <div className="absolute bottom-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded font-medium">
            🔥 Trending
          </div>
        )}
      </div>

      {/* Title Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
        <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
          {resource.title}
        </h3>
        <div className="flex items-center space-x-2 text-xs text-gray-300">
          <span>{resource.duration}</span>
          <span>•</span>
          <span>{resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="relative h-96 bg-gradient-to-r from-purple-900 via-blue-900 to-indigo-900 flex items-center">
        <div className="absolute inset-0 bg-black bg-opacity-30"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <h1 className="text-5xl font-bold mb-4">Learning Hub</h1>
          <p className="text-xl text-gray-300 mb-6">
            Personalized for: {userProfile.targetRole}
          </p>
          <p className="text-gray-400 max-w-2xl">
            Curated courses, tutorials, and resources to accelerate your journey from 
            {userProfile.currentRole} to {userProfile.targetRole}
          </p>
        </div>
      </div>

      {/* Category Navigation */}
      <div className="sticky top-0 z-20 bg-black bg-opacity-95 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex space-x-6 overflow-x-auto">
            {Object.entries(categories).map(([key, category]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={cn(
                  "text-sm font-medium whitespace-nowrap pb-2 border-b-2 transition-colors",
                  selectedCategory === key
                    ? "text-white border-white"
                    : "text-gray-400 border-transparent hover:text-gray-300"
                )}
              >
                {category.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Featured Section for Trending */}
        {selectedCategory === 'trending' && (
          <div className="mb-12">
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="md:col-span-2">
                <ResourceCard resource={categories.trending.items[0]} size="large" />
              </div>
              <div className="space-y-4">
                {categories.trending.items.slice(1, 3).map(resource => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Category Content */}
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-2">{categories[selectedCategory as keyof typeof categories].title}</h2>
            <p className="text-gray-400 mb-6">{categories[selectedCategory as keyof typeof categories].description}</p>
            
            {/* Horizontal Scrolling Row */}
            <div className="overflow-x-auto pb-4">
              <div className="flex space-x-4" style={{ width: 'max-content' }}>
                {categories[selectedCategory as keyof typeof categories].items.map(resource => (
                  <div key={resource.id} className="w-64 flex-shrink-0">
                    <ResourceCard resource={resource} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Continue Watching / Recently Added */}
          {selectedCategory === 'trending' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Continue Learning</h2>
              <div className="grid md:grid-cols-4 gap-6">
                {learningResources.slice(0, 4).map(resource => (
                  <div key={resource.id} className="relative">
                    <ResourceCard resource={resource} />
                    {/* Progress bar */}
                    <div className="mt-2">
                      <div className="bg-gray-700 h-1 rounded">
                        <div 
                          className="bg-red-600 h-1 rounded" 
                          style={{ width: `${Math.random() * 60 + 20}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* My List */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">🎯 Recommended for You</h2>
          <div className="grid md:grid-cols-5 gap-4">
            {learningResources.filter(r => r.recommended).slice(0, 5).map(resource => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>

        {/* Stats Footer */}
        <div className="mt-16 bg-gray-900 rounded-lg p-6">
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-400">{learningResources.length}</div>
              <div className="text-gray-400 text-sm">Total Resources</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">{learningResources.filter(r => r.recommended).length}</div>
              <div className="text-gray-400 text-sm">Recommended</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-400">12</div>
              <div className="text-gray-400 text-sm">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-400">85h</div>
              <div className="text-gray-400 text-sm">Learning Time</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Calendar Tab Component
function CalendarTab({ 
  calendarData, 
  userProfile 
}: {
  calendarData: CalendarDay[];
  userProfile: UserProfile;
}) {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<CalendarDay | null>(null);

  const getDateColor = (day: CalendarDay) => {
    if (!day.hasActivity) return 'bg-gray-100';
    if (day.streak) return 'bg-orange-500';
    return 'bg-blue-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Learning Calendar</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span className="text-sm">Streak Days</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm">Active Days</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Calendar */}
        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">
              {today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="text-sm text-gray-600">
              🔥 {userProfile.streak} day streak • Total active days: {userProfile.totalDays}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 p-2">
                {day}
              </div>
            ))}
            
            {calendarData.map((day, index) => (
              <button
                key={index}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "aspect-square rounded-lg text-sm font-medium transition-all hover:scale-105",
                  getDateColor(day),
                  day.hasActivity ? 'text-white' : 'text-gray-600',
                  selectedDate?.date.getDate() === day.date.getDate() ? 'ring-2 ring-purple-500' : ''
                )}
              >
                {day.date.getDate()}
              </button>
            ))}
          </div>
        </div>

        {/* Day Details */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            {selectedDate ? selectedDate.date.toLocaleDateString() : 'Select a day'}
          </h3>
          
          {selectedDate ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">XP Earned</span>
                <span className="font-bold text-blue-600">+{selectedDate.xpEarned}</span>
              </div>
              
              {selectedDate.streak && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <span>🔥</span>
                    <span className="text-sm font-medium text-orange-800">Streak Day!</span>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-2">Activities</h4>
                <div className="space-y-2">
                  {selectedDate.tasks.map((task, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span>{task.completed ? '✅' : '⏳'}</span>
                      <span className="text-sm">{task.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <span className="text-4xl mb-2 block">📅</span>
              <span>Click on a day to see your activities</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Planner Tab Component
function PlannerTab() {
  const [activeView, setActiveView] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [tasks, setTasks] = useState<PlannerTask[]>([
    {
      id: '1',
      title: 'Complete Node.js Tutorial',
      description: 'Finish chapters 1-3 of the Node.js course',
      priority: 'high',
      category: 'Learning',
      completed: false,
      dueDate: new Date(),
      estimatedTime: '2 hours',
      xpReward: 100
    }
  ]);

  const [showAddTask, setShowAddTask] = useState(false);

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'border-l-red-500 bg-red-50',
      medium: 'border-l-yellow-500 bg-yellow-50',
      low: 'border-l-green-500 bg-green-50'
    };
    return colors[priority as keyof typeof colors] || 'border-l-gray-500 bg-gray-50';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Personal Planner</h2>
        <button 
          onClick={() => setShowAddTask(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Add Task
        </button>
      </div>

      {/* View Selector */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        {['daily', 'weekly', 'monthly'].map(view => (
          <button
            key={view}
            onClick={() => setActiveView(view as any)}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all capitalize",
              activeView === view 
                ? "bg-white text-gray-900 shadow-sm" 
                : "text-gray-600 hover:text-gray-900"
            )}
          >
            {view}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {tasks.map(task => (
          <div key={task.id} className={cn(
            "p-4 rounded-lg border-l-4",
            getPriorityColor(task.priority)
          )}>
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => setTasks(prev => prev.map(t => 
                    t.id === task.id ? { ...t, completed: !t.completed } : t
                  ))}
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center mt-1",
                    task.completed 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'border-gray-300 hover:border-blue-500'
                  )}
                >
                  {task.completed && '✓'}
                </button>
                <div>
                  <h3 className={cn(
                    "font-medium",
                    task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                  )}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>📁 {task.category}</span>
                    <span>⏱️ {task.estimatedTime}</span>
                    <span>🎯 +{task.xpReward} XP</span>
                  </div>
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="text-gray-500">Due: {task.dueDate.toLocaleDateString()}</div>
                <div className={cn(
                  "mt-1 px-2 py-1 rounded text-xs",
                  task.priority === 'high' ? 'bg-red-100 text-red-800' :
                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                )}>
                  {task.priority}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Add New Task</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Task title"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Description"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
              <div className="grid grid-cols-2 gap-4">
                <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option>High Priority</option>
                  <option>Medium Priority</option>
                  <option>Low Priority</option>
                </select>
                <input
                  type="date"
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAddTask(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowAddTask(false)}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Add Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}