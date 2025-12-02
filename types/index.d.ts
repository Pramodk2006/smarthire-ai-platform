interface Resume {
    id: string;
    companyName?: string;
    jobTitle?: string;
    imagePath: string;
    resumePath: string;
    feedback: Feedback;
    jobDescription?: JobDescription;
    skillAnalysis?: SkillAnalysis;
}

interface JobDescription {
    id: string;
    title: string;
    company: string;
    description: string;
    requirements: string[];
    skills: ExtractedSkill[];
    experience: string;
    education: string;
    salary?: string;
    location?: string;
    uploadedAt: Date;
}

interface ExtractedSkill {
    name: string;
    category: 'technical' | 'soft' | 'industry' | 'certification';
    importance: 'required' | 'preferred' | 'nice-to-have';
    experience?: string;
}

interface SkillAnalysis {
    overallMatch: number;
    skillMatches: SkillMatch[];
    skillGaps: SkillGap[];
    recommendations: SkillRecommendation[];
    roleMatch: RoleMatch;
}

interface SkillMatch {
    skill: string;
    category: string;
    resumeStrength: number;
    jobRequirement: number;
    match: number;
    status: 'strong-match' | 'partial-match' | 'weak-match' | 'missing';
}

interface SkillGap {
    skill: string;
    category: string;
    importance: 'critical' | 'important' | 'nice-to-have';
    priority: number;
    learningPath: LearningPath;
}

interface SkillRecommendation {
    type: 'upskill' | 'highlight' | 'certify' | 'experience';
    skill: string;
    priority: 'high' | 'medium' | 'low';
    timeframe: string;
    resources: LearningResource[];
    impact: string;
}

interface RoleMatch {
    title: number;
    experience: number;
    education: number;
    overall: number;
    readiness: 'ready' | 'nearly-ready' | 'needs-development';
}

interface LearningPath {
    estimatedTime: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    resources: LearningResource[];
    milestones: string[];
}

interface LearningResource {
    type: "youtube" | "course" | "certification" | "book" | "project";
    title: string;
    description: string;
    url: string;
    thumbnail?: string;
    provider?: string;
    duration?: string;
    level?: "Beginner" | "Intermediate" | "Advanced";
    cost?: 'free' | 'paid';
    rating?: number;
}

interface JobApplication {
    id: string;
    jobTitle: string;
    company: string;
    location?: string;
    salary?: string;
    applicationDate: Date;
    status: ApplicationStatus;
    source: 'linkedin' | 'indeed' | 'company-website' | 'referral' | 'recruiter' | 'other';
    priority: 'high' | 'medium' | 'low';
    notes?: string;
    contacts?: ApplicationContact[];
    timeline: ApplicationEvent[];
    jobUrl?: string;
    jobDescription?: string;
    skillMatch?: number;
    resumeVersion?: string;
    coverLetterCustomized?: boolean;
    followUpReminders?: FollowUpReminder[];
}

interface ApplicationStatus {
    current: 'applied' | 'screening' | 'interview' | 'technical' | 'final' | 'offer' | 'rejected' | 'withdrawn';
    substatus?: string;
    lastUpdated: Date;
    nextStep?: string;
    expectedDate?: Date;
}

interface ApplicationContact {
    name: string;
    role: string;
    email?: string;
    linkedin?: string;
    phone?: string;
    notes?: string;
}

interface ApplicationEvent {
    id: string;
    type: 'application-sent' | 'email-received' | 'phone-screen' | 'interview' | 'technical-test' | 'offer' | 'rejection' | 'follow-up' | 'note';
    date: Date;
    title: string;
    description?: string;
    outcome?: 'positive' | 'negative' | 'neutral';
    nextAction?: string;
    attachments?: string[];
}

interface FollowUpReminder {
    id: string;
    date: Date;
    type: 'follow-up' | 'thank-you' | 'check-in' | 'application-deadline';
    message: string;
    completed: boolean;
}

interface JobTrackingStats {
    totalApplications: number;
    activeApplications: number;
    responseRate: number;
    interviewRate: number;
    offerRate: number;
    averageResponseTime: number;
    topCompanies: { company: string; count: number }[];
    topSources: { source: string; count: number }[];
    monthlyTrend: { month: string; applications: number; responses: number }[];
}

interface MentorshipData {
    user: {
        name: string;
        currentRole: string;
        targetRole: string;
        experience: number;
        strengths: string[];
        improvementAreas: string[];
    };
    careerGoals: {
        shortTerm: string[];
        longTerm: string[];
        timeline: string;
    };
    skillProgress: SkillProgress[];
    recommendations: MentorshipRecommendation[];
    milestones: CareerMilestone[];
    weeklyPlan: WeeklyPlan;
}

interface SkillProgress {
    skill: string;
    category: string;
    currentLevel: number;
    targetLevel: number;
    progress: number;
    timeToTarget: string;
    resources: LearningResource[];
    lastUpdated: Date;
}

interface MentorshipRecommendation {
    id: string;
    type: 'skill' | 'career' | 'networking' | 'application' | 'interview';
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    action: string;
    timeframe: string;
    impact: string;
    completed: boolean;
    dueDate?: Date;
}

interface CareerMilestone {
    id: string;
    title: string;
    description: string;
    targetDate: Date;
    progress: number;
    status: 'not-started' | 'in-progress' | 'completed';
    tasks: { task: string; completed: boolean }[];
}

interface WeeklyPlan {
    week: string;
    focus: string;
    tasks: {
        day: string;
        activities: {
            type: 'learning' | 'practice' | 'networking' | 'application';
            title: string;
            duration: string;
            completed: boolean;
        }[];
    }[];
}

interface Feedback {
    overallScore: number;
    ATS: {
        score: number;
        tips: {
            type: "good" | "improve";
            tip: string;
        }[];
    };
    toneAndStyle: {
        score: number;
        tips: {
            type: "good" | "improve";
            tip: string;
            explanation: string;
        }[];
    };
    content: {
        score: number;
        tips: {
            type: "good" | "improve";
            tip: string;
            explanation: string;
        }[];
    };
    structure: {
        score: number;
        tips: {
            type: "good" | "improve";
            tip: string;
            explanation: string;
        }[];
    };
    skills: {
        score: number;
        tips: {
            type: "good" | "improve";
            tip: string;
            explanation: string;
        }[];
    };
}
