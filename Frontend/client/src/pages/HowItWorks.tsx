import Header from '@/components/Header';
import DynamicBackground, { TextHover, TileGlow } from '@/components/DynamicBackground';
import { Card } from '@/components/ui/card';
import { CheckCircle, Upload, FileSearch, BarChart } from 'lucide-react';

interface HowItWorksProps {
  onHomeClick?: () => void;
}

export default function HowItWorks({ onHomeClick }: HowItWorksProps) {
  const steps = [
    {
      icon: Upload,
      title: 'Upload Your Resume',
      description: 'Simply drag and drop your resume in PDF format, or click to select the file from your computer. Our platform ensures your data is handled securely.',
    },
    {
      icon: FileSearch,
      title: 'AI-Powered Analysis',
      description: 'Our advanced machine learning models scan your resume, identifying key information, skills, and project details for a comprehensive evaluation.',
    },
    {
      icon: BarChart,
      title: 'Get Personalized Insights',
      description: 'Receive a detailed report with job field predictions, skill recommendations, and actionable suggestions to improve your resume\'s impact.',
    },
  ];

  return (
    <DynamicBackground>
      <Header onHomeClick={onHomeClick} />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <TextHover as="h1" className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-lg">How It Works</TextHover>
          <p className="text-xl text-white/90 max-w-2xl mx-auto drop-shadow-md mt-4">
            A simple, three-step process to unlock your resume's full potential.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <TileGlow key={index}>
              <Card className="p-8 text-center hover-elevate border border-white/20 shadow-xl bg-white/10 backdrop-blur-md h-full">
                <div className={`w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-white">{step.title}</h3>
                <p className="text-base text-white/80">{step.description}</p>
              </Card>
            </TileGlow>
          ))}
        </div>

        <div className="text-center mt-16">
          <TextHover as="h2" className="text-3xl font-bold mb-4 text-white drop-shadow-lg">Ready to Get Started?</TextHover>
          <p className="text-white/90 max-w-2xl mx-auto drop-shadow-md">
            Begin your journey toward a more effective resume today.
          </p>
          <a href="/">
            <button className="mt-8 px-8 py-3 bg-green-500 text-white font-bold rounded-lg shadow-lg hover:bg-green-600 transition-colors duration-300">
              Analyze My Resume
            </button>
          </a>
        </div>
      </main>
    </DynamicBackground>
  );
}
