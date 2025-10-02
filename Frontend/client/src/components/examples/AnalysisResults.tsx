import AnalysisResults from '../AnalysisResults';

export default function AnalysisResultsExample() {
  // Mock data similar to the Flask app structure
  const mockData = {
    topClassifications: [
      { field: "Software Engineering", confidence: 0.92 },
      { field: "Data Science", confidence: 0.78 },
      { field: "Product Management", confidence: 0.65 }
    ],
    skills: [
      { skill: "Python", category: "Programming", matched: true },
      { skill: "React", category: "Frontend", matched: true },
      { skill: "Machine Learning", category: "AI/ML", matched: true },
      { skill: "SQL", category: "Database", matched: true },
      { skill: "Docker", category: "DevOps", matched: false },
      { skill: "AWS", category: "Cloud", matched: true },
      { skill: "Node.js", category: "Backend", matched: true },
      { skill: "TypeScript", category: "Programming", matched: false },
      { skill: "Git", category: "Version Control", matched: true },
      { skill: "Agile", category: "Methodology", matched: true }
    ],
    fontSize: "11-12pt",
    charactersPerLine: "60-80",
    projectSuggestions: [
      {
        project_title: "E-commerce Web Application",
        suggestions: "Consider adding details about the technology stack used, performance optimizations implemented, and user engagement metrics achieved. Highlight any A/B testing or conversion rate improvements."
      },
      {
        project_title: "Machine Learning Model for Prediction",
        suggestions: "Include specific accuracy metrics, dataset size, and model performance comparisons. Mention any production deployment details and real-world impact."
      },
      {
        project_title: "Mobile App Development",
        suggestions: "Add information about app store ratings, download numbers, or user feedback. Include technical challenges overcome and platform-specific optimizations."
      }
    ],
    whitespaceSuggestions: [
      {
        pointer: "Developed web applications using React and Node.js",
        alternate_wording: "Architected and delivered 3 full-stack web applications using React.js and Node.js, serving 10,000+ daily active users with 99.9% uptime"
      },
      {
        pointer: "Worked on machine learning projects",
        alternate_wording: "Designed and implemented machine learning models achieving 95% accuracy in predictive analytics, reducing operational costs by 25%"
      },
      {
        pointer: "Experience with databases",
        alternate_wording: "Optimized PostgreSQL database queries and implemented Redis caching, improving application response time by 40%"
      }
    ]
  };

  const handleStartOver = () => {
    console.log('Start over clicked');
  };

  const handleDownload = () => {
    console.log('Download report clicked');
  };

  return (
    <div className="p-8 bg-background min-h-screen">
      <AnalysisResults
        data={mockData}
        onStartOver={handleStartOver}
        onDownload={handleDownload}
      />
    </div>
  );
}