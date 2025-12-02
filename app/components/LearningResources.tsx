import { useLocation } from "react-router";
import { useState } from "react";

interface LearningResource {
  type: "youtube" | "course";
  title: string;
  description: string;
  url: string;
  thumbnail?: string;
  provider?: string;
  duration?: string;
  level?: "Beginner" | "Intermediate" | "Advanced";
}

interface SkillCategory {
  category: string;
  resources: LearningResource[];
}

const skillsData: Record<string, SkillCategory> = {
  "ml-ai": {
    category: "Machine Learning & AI",
    resources: [
      {
        type: "youtube",
        title: "Machine Learning Course - Learning Path",
        description: "Complete machine learning course covering fundamentals to advanced topics",
        url: "https://www.youtube.com/watch?v=Gv9_4yMHFhI",
        thumbnail: "https://img.youtube.com/vi/Gv9_4yMHFhI/mqdefault.jpg",
        duration: "12 hours",
        level: "Beginner"
      },
      {
        type: "youtube",
        title: "PyTorch Full Course 2024",
        description: "Learn PyTorch from scratch with practical examples",
        url: "https://www.youtube.com/watch?v=V_xro1bcAuA",
        thumbnail: "https://img.youtube.com/vi/V_xro1bcAuA/mqdefault.jpg",
        duration: "8 hours",
        level: "Intermediate"
      },
      {
        type: "course",
        title: "Machine Learning Specialization",
        description: "Stanford's comprehensive ML course on Coursera",
        url: "https://coursera.org/specializations/machine-learning-introduction",
        provider: "Coursera",
        level: "Beginner"
      },
      {
        type: "youtube",
        title: "Deep Learning Fundamentals",
        description: "Understanding neural networks and deep learning concepts",
        url: "https://www.youtube.com/watch?v=aircAruvnKk",
        thumbnail: "https://img.youtube.com/vi/aircAruvnKk/mqdefault.jpg",
        duration: "3.5 hours",
        level: "Beginner"
      }
    ]
  },
  "frameworks": {
    category: "ML Frameworks (Keras, PyTorch, TensorFlow)",
    resources: [
      {
        type: "youtube",
        title: "Keras Tutorial for Beginners",
        description: "Complete guide to building neural networks with Keras",
        url: "https://www.youtube.com/watch?v=qFJeN9V1ZsI",
        thumbnail: "https://img.youtube.com/vi/qFJeN9V1ZsI/mqdefault.jpg",
        duration: "2 hours",
        level: "Beginner"
      },
      {
        type: "youtube",
        title: "TensorFlow 2.0 Complete Course",
        description: "Master TensorFlow 2.0 for machine learning projects",
        url: "https://www.youtube.com/watch?v=tPYj3fFJGjk",
        thumbnail: "https://img.youtube.com/vi/tPYj3fFJGjk/mqdefault.jpg",
        duration: "7 hours",
        level: "Intermediate"
      },
      {
        type: "course",
        title: "Deep Learning with PyTorch",
        description: "Hands-on deep learning course using PyTorch",
        url: "https://www.udacity.com/course/deep-learning-pytorch--ud188",
        provider: "Udacity",
        level: "Intermediate"
      }
    ]
  },
  "statistics": {
    category: "Statistical Analysis Tools",
    resources: [
      {
        type: "youtube",
        title: "Statistics for Data Science",
        description: "Essential statistics concepts for data analysis",
        url: "https://www.youtube.com/watch?v=xxpc-HPKN28",
        thumbnail: "https://img.youtube.com/vi/xxpc-HPKN28/mqdefault.jpg",
        duration: "8 hours",
        level: "Beginner"
      },
      {
        type: "youtube",
        title: "NumPy Complete Tutorial",
        description: "Master NumPy for numerical computing and data analysis",
        url: "https://www.youtube.com/watch?v=QUT1VHiLmmI",
        thumbnail: "https://img.youtube.com/vi/QUT1VHiLmmI/mqdefault.jpg",
        duration: "5 hours",
        level: "Beginner"
      },
      {
        type: "youtube",
        title: "Pandas Tutorial - Complete Data Analysis",
        description: "Complete guide to data manipulation with Pandas",
        url: "https://www.youtube.com/watch?v=vmEHCJofslg",
        thumbnail: "https://img.youtube.com/vi/vmEHCJofslg/mqdefault.jpg",
        duration: "6 hours",
        level: "Beginner"
      },
      {
        type: "course",
        title: "Statistical Learning",
        description: "Stanford's statistical learning course with R",
        url: "https://online.stanford.edu/courses/sohs-ystatslearning-statistical-learning",
        provider: "Stanford Online",
        level: "Advanced"
      }
    ]
  },
  "nlp": {
    category: "Natural Language Processing",
    resources: [
      {
        type: "youtube",
        title: "NLP with Python - Complete Course",
        description: "Learn natural language processing from basics to advanced",
        url: "https://www.youtube.com/watch?v=X2vAabgKiuM",
        thumbnail: "https://img.youtube.com/vi/X2vAabgKiuM/mqdefault.jpg",
        duration: "12 hours",
        level: "Intermediate"
      },
      {
        type: "course",
        title: "Natural Language Processing Specialization",
        description: "Comprehensive NLP course by deeplearning.ai",
        url: "https://coursera.org/specializations/natural-language-processing",
        provider: "Coursera",
        level: "Intermediate"
      }
    ]
  },
  "computer-vision": {
    category: "Computer Vision",
    resources: [
      {
        type: "youtube",
        title: "Computer Vision Course",
        description: "Complete computer vision tutorial with OpenCV and Python",
        url: "https://www.youtube.com/watch?v=oXlwWbU8l2o",
        thumbnail: "https://img.youtube.com/vi/oXlwWbU8l2o/mqdefault.jpg",
        duration: "16 hours",
        level: "Intermediate"
      },
      {
        type: "course",
        title: "Convolutional Neural Networks",
        description: "Deep learning for computer vision applications",
        url: "https://coursera.org/learn/convolutional-neural-networks",
        provider: "Coursera",
        level: "Advanced"
      }
    ]
  }
};

const ResourceCard = ({ resource }: { resource: LearningResource }) => {
  const openResource = () => {
    window.open(resource.url, '_blank');
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border"
      onClick={openResource}
    >
      <div className="flex flex-col gap-4">
        {resource.type === "youtube" && resource.thumbnail && (
          <div className="relative">
            <img 
              src={resource.thumbnail} 
              alt={resource.title}
              className="w-full h-40 object-cover rounded-lg"
            />
            <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
              YouTube
            </div>
            {resource.duration && (
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-xs">
                {resource.duration}
              </div>
            )}
          </div>
        )}
        
        {resource.type === "course" && (
          <div className="h-40 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <div className="text-center text-white">
              <div className="w-12 h-12 mx-auto mb-2 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <span className="text-lg font-bold">C</span>
              </div>
              <div className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium">
                Course
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
              {resource.title}
            </h3>
            {resource.level && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                resource.level === 'Beginner' ? 'bg-green-100 text-green-800' :
                resource.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {resource.level}
              </span>
            )}
          </div>
          
          <p className="text-gray-600 text-sm line-clamp-3">
            {resource.description}
          </p>
          
          {resource.provider && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-gray-500">Provider:</span>
              <span className="text-xs font-medium text-blue-600">{resource.provider}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {resource.type === "youtube" ? (
                <span className="text-red-600">▶</span>
              ) : (
                <span className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs">C</span>
              )}
              <span className="capitalize">{resource.type}</span>
            </div>
            
            <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
              Learn More →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CategorySection = ({ skillCategory }: { skillCategory: SkillCategory }) => {
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{skillCategory.category}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {skillCategory.resources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} />
        ))}
      </div>
    </div>
  );
};

const LearningResources = () => {
  const location = useLocation();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Extract skill categories from URL params or default to all
  const searchParams = new URLSearchParams(location.search);
  const skillsParam = searchParams.get('skills');
  
  const categoriesToShow = skillsParam 
    ? skillsParam.split(',').filter(skill => skillsData[skill])
    : Object.keys(skillsData);

  const filteredSkillsData = categoriesToShow.map(key => skillsData[key]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Learning Resources
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Enhance your skills with curated YouTube videos and online courses. 
            These resources are specifically selected to help you improve the areas identified in your resume analysis.
          </p>
        </div>

        {/* Skill Categories Filter */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Available Skill Categories:</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(skillsData).map(([key, data]) => (
              <span 
                key={key}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  categoriesToShow.includes(key) 
                    ? 'bg-blue-100 text-blue-800 border-2 border-blue-300' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {data.category}
              </span>
            ))}
          </div>
        </div>

        {/* Learning Resources */}
        <div className="space-y-12">
          {filteredSkillsData.length > 0 ? (
            filteredSkillsData.map((skillCategory, index) => (
              <CategorySection key={index} skillCategory={skillCategory} />
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                No learning resources found for the specified skills.
              </p>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="bg-white rounded-xl shadow-md p-8 mt-12 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to boost your skills?
          </h3>
          <p className="text-gray-600 mb-6">
            Start with the beginner-friendly resources and gradually work your way up to advanced topics. 
            Consistent learning is the key to improving your resume score!
          </p>
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => window.history.back()}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              ← Back to Resume
            </button>
            <button 
              onClick={() => window.open('https://www.coursera.org/', '_blank')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Explore More Courses
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningResources;