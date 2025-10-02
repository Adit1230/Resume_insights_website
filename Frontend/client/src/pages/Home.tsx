import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ResumeUpload from '@/components/ResumeUpload';
import ProgressIndicator from '@/components/ProgressIndicator';
import AnalysisResults from '@/components/AnalysisResults';
import DynamicBackground, { TextHover, TileGlow } from '@/components/DynamicBackground';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Zap, Shield, TrendingUp, FileText, Sparkles } from 'lucide-react';

type AppState = 'upload' | 'analyzing' | 'results';

// Updated interface for AnalysisData, removing font and character recommendations
interface AnalysisData {
  topClassifications: { field: string; confidence: number }[];
  skills: any[];
  projectSuggestions: { project_title: string; suggestions: string }[];
  whitespaceSuggestions: { pointer: string; alternate_wording: string }[];
}

// Updated interface for the backend response
interface BackendResponse {
  pointerwise_whitespace_suggestions: {
    pointer: string;
    alternate_wording: string;
  }[];
  projects_followup: {
    project_title: string;
    suggestions: string;
  }[];
  'Top 1 Classification': [string, number];
  'Top 2 Classification': [string, number];
  'Top 3 Classification': [string, number];
}

interface HomeProps {
  onHomeClick?: () => void;
}

export default function Home({ onHomeClick }: HomeProps) {
  const [currentState, setCurrentState] = useState<AppState>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);

  // Simplified progress steps to a single "Analyzing" step
  const [progressSteps, setProgressSteps] = useState<Array<{
    id: string;
    label: string;
    description: string;
    status: 'pending' | 'active' | 'completed' | 'error';
  }>>([
    {
      id: 'analyzing',
      label: 'Analyzing Resume',
      description: 'Our AI is processing your document to generate insights.',
      status: 'pending'
    }
  ]);

  useEffect(() => {
    // This effect creates a smooth, simulated progress bar animation during the analysis phase.
    if (currentState === 'analyzing') {
      const interval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 95) { // Stop just short of 100% to wait for backend
            clearInterval(interval);
            return 95;
          }
          return prev + 5; // Increment progress
        });
      }, 500); // Update every 200ms

      return () => clearInterval(interval); // Cleanup on component unmount or state change
    }
  }, [currentState]);

  const handleThemeToggle = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      document.documentElement.classList.toggle('dark', newMode);
      return newMode;
    });
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setCurrentState('analyzing');
    setAnalysisProgress(0);
    
    // Set the single step to active
    setProgressSteps(steps => steps.map(step => ({ ...step, status: 'active' })));

    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Analysis failed with status: ${response.status}`);
      }

      const data: BackendResponse = await response.json();

      // Transform backend data, removing the unused font and character properties
      const transformedData: AnalysisData = {
        topClassifications: [
          { field: data['Top 1 Classification'][0], confidence: data['Top 1 Classification'][1] },
          { field: data['Top 2 Classification'][0], confidence: data['Top 2 Classification'][1] },
          { field: data['Top 3 Classification'][0], confidence: data['Top 3 Classification'][1] },
        ],
        skills: [], // New backend doesn't provide skill details
        projectSuggestions: data.projects_followup,
        whitespaceSuggestions: data.pointerwise_whitespace_suggestions,
      };

      setAnalysisData(transformedData);
      setAnalysisProgress(100); // Complete the progress bar
      setProgressSteps(steps => steps.map(step => ({ ...step, status: 'completed' })));

      // Wait briefly before showing results for a smoother UI transition
      setTimeout(() => {
        setCurrentState('results');
      }, 500);

    } catch (error) {
      console.error('Error during analysis:', error);
      setProgressSteps(steps => steps.map(step => ({ ...step, status: 'error' })));
      setTimeout(handleStartOver, 3000); // Reset to upload screen after a short delay on error
    }
  };

  const handleStartOver = () => {
    setCurrentState('upload');
    setSelectedFile(null);
    setAnalysisProgress(0);
    setAnalysisData(null);
    setProgressSteps(steps => steps.map(step => ({ ...step, status: 'pending' })));
  };

  const handleDownload = () => {
    console.log('Download triggered');
  };

  const features = [
    { icon: Zap, title: "AI-Powered Analysis", description: "Advanced machine learning models analyze your resume for job field predictions and skill optimization." },
    { icon: TrendingUp, title: "Career Insights", description: "Get personalized recommendations to improve your resume and increase your chances of landing interviews." },
    { icon: Shield, title: "Secure & Private", description: "Your resume data is processed securely and never stored or shared with third parties." },
    { icon: Sparkles, title: "Instant Results", description: "Get comprehensive analysis and actionable feedback within seconds of uploading your resume." }
  ];

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <DynamicBackground>
        <Header onThemeToggle={handleThemeToggle} isDarkMode={isDarkMode} onHomeClick={handleStartOver} />
        
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {currentState === 'upload' && (
            <div className="space-y-12">
              <div className="text-center space-y-4 py-12">
                 <div className="flex justify-center mb-6">
                  <div className="p-4 bg-gradient-to-br from-red-500/30 via-yellow-500/30 to-blue-500/30 rounded-2xl shadow-2xl border border-white/30 backdrop-blur-sm">
                    <FileText className="w-12 h-12 text-white drop-shadow-lg" />
                  </div>
                </div>
                <TextHover as="h1" className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-lg">Resume Insights Analyzer</TextHover>
                <TextHover as="p" className="text-xl text-white/90 max-w-2xl mx-auto drop-shadow-md">Upload your resume for instant AI-powered analysis. Get job field predictions, skill insights, and professional improvement suggestions.</TextHover>
                <div className="flex flex-wrap justify-center gap-2 mt-6">
                  <Badge variant="secondary" className="px-3 py-1 bg-green-500/90 text-white border-green-400 shadow-lg backdrop-blur-sm"><CheckCircle className="w-3 h-3 mr-1" />Free Analysis</Badge>
                  <Badge variant="secondary" className="px-3 py-1 bg-blue-500/90 text-white border-blue-400 shadow-lg backdrop-blur-sm"><CheckCircle className="w-3 h-3 mr-1" />Instant Results</Badge>
                  <Badge variant="secondary" className="px-3 py-1 bg-red-500/90 text-white border-red-400 shadow-lg backdrop-blur-sm"><CheckCircle className="w-3 h-3 mr-1" />AI-Powered</Badge>
                </div>
              </div>
              <div className="text-center">
                <a href="#upload-section">
                  <Button variant="default" size="lg" className="hover-elevate">
                    Get Started
                  </Button>
                </a>
              </div>
              <div id="features" className="py-12">
                <div className="text-center mb-12">
                  <TextHover as="h2" className="text-3xl font-bold mb-4 text-white drop-shadow-lg">Why Choose Resume Insights?</TextHover>
                  <p className="text-white/90 max-w-2xl mx-auto drop-shadow-md">Our advanced AI technology provides comprehensive analysis to help you create a winning resume.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {features.map((feature, index) => (
                    <TileGlow key={index}>
                      <Card className="p-6 text-center hover-elevate border border-white/20 shadow-xl bg-white/10 backdrop-blur-md">
                        <div className={`w-12 h-12 bg-gradient-to-br from-${['blue','green','red','yellow'][index]}-500 to-${['blue','green','red','yellow'][index]}-600 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                          <feature.icon className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-semibold mb-2 text-white">{feature.title}</h3>
                        <p className="text-sm text-white/80">{feature.description}</p>
                      </Card>
                    </TileGlow>
                  ))}
                </div>
              </div>
              <div id="upload-section">
                <ResumeUpload onFileSelect={handleFileSelect} onAnalyze={handleAnalyze} isAnalyzing={currentState === 'analyzing'} selectedFile={selectedFile} onRemoveFile={handleRemoveFile} />
              </div>
            </div>
          )}

          {currentState === 'analyzing' && (
            <div className="space-y-8 py-12">
              <div className="text-center space-y-4">
                <h2 className="text-2xl font-bold text-white drop-shadow-lg">Analyzing Your Resume</h2>
                <p className="text-white/90 drop-shadow-md">Our AI models are processing your resume to provide comprehensive insights.</p>
              </div>
              <ProgressIndicator steps={progressSteps} currentProgress={analysisProgress} message="Please wait while we generate your personalized report..." />
            </div>
          )}

          {currentState === 'results' && analysisData && (
            <div className="py-8">
              <AnalysisResults data={analysisData} onStartOver={handleStartOver} onDownload={handleDownload} />
            </div>
          )}
        </main>

        <footer className="border-t border-white/20 bg-black/50 backdrop-blur-md py-8 mt-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-sm text-white/80">
              <p>© 2024 Resume Insights Analyzer. Built with AI technology for professional success.</p>
            </div>
          </div>
        </footer>
      </DynamicBackground>
    </div>
  );
}
