
import Header from '@/components/Header';
import DynamicBackground, { TextHover } from '@/components/DynamicBackground';
import { Card } from '@/components/ui/card';
import { Book, Database, Cpu, Workflow, BarChart, BrainCircuit } from 'lucide-react';

interface HowItWorksProps {
  onHomeClick?: () => void;
}

export default function HowItWorks({ onHomeClick }: HowItWorksProps) {
  const technicalSections = [
    {
      icon: Book,
      title: 'Introduction',
      content: 'The Resume Classifier System is designed to automatically categorize resumes into predefined professional fields based on textual content. The model leverages machine learning text classification techniques, using multiple sections of a resume (e.g., Skills, Projects, Experience) to enhance prediction accuracy.',
    },
    {
      icon: Database,
      title: 'Dataset and Fields',
      content: (
        <div>
          <p>The system was trained using a dataset of over 1000 resumes. Each resume is broken down into 8 sections:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Introduction</li>
            <li>Skills</li>
            <li>Academic Achievements</li>
            <li>Projects</li>
            <li>Positions of Responsibility</li>
            <li>Extracurricular Activities</li>
            <li>Professional Experiences</li>
            <li>Text (the full resume text)</li>
          </ul>
          <p className="mt-4">The model classifies resumes into one of 6 professional fields: <strong>Analytics-Quant, Consult, Core, FMCG, Finance, and IT-Software</strong>.</p>
        </div>
      ),
    },
    {
      icon: Cpu,
      title: 'SVC Model Mechanics',
      content: (
        <div className="space-y-4">
          <p>The core of our system is a Support Vector Classifier (SVC). Here’s how it works:</p>
          <ol className="list-decimal list-inside space-y-2">
            <li><strong>TF-IDF Vectorization:</strong> Text is converted into numerical vectors using TF-IDF, which emphasizes unique and important words.</li>
            <li><strong>Hyperplane Separation:</strong> The SVC finds an optimal hyperplane to separate resumes into different career fields.</li>
            <li><strong>Soft Margins:</strong> It uses a penalty parameter (C) to handle imperfectly separated data, creating a more robust model.</li>
            <li><strong>RBF Kernel:</strong> It uses an RBF Kernel to find complex, non-linear boundaries between job categories in the data.</li>
            <li><strong>Platt Scaling:</strong> Raw distance scores from the model are converted into meaningful probabilities, giving you a clear confidence score.</li>
          </ol>
        </div>
      ),
    },
    {
      icon: Workflow,
      title: 'Model Workflow',
      content: (
        <ol className="list-decimal list-inside space-y-4">
          <li><strong>Upload:</strong> You upload your resume in PDF format.</li>
          <li><strong>Extraction:</strong> The system identifies and extracts text from the 8 predefined sections of the resume.</li>
          <li><strong>Section-wise Analysis:</strong> Each section is analyzed by its own dedicated SVC model.</li>
          <li><strong>Weighted Combination:</strong> Predictions from each section are combined using a weighted average. The weight for each section is calculated as the fourth power of the accuracy of the model trained on that specific section, ensuring that more historically accurate sections have a greater impact on the final prediction.</li>
          <li><strong>Final Ranking:</strong> The system calculates a final score and presents the top 3 matching job fields with their confidence percentages.</li>
        </ol>
      ),
    },
    {
      icon: BarChart,
      title: 'Interpreting the Output',
      content: 'The system returns your top 3 predicted fields, ranked by their final probability. The confidence score represents the model’s certainty in its prediction—a higher score indicates a stronger match.',
    },
    {
      icon: BrainCircuit,
      title: 'Improvement Suggestions',
      content: (
        <div>
          <p>Improvement suggestions are generated using the <strong>Gemini API</strong>. The PDF is sent to the API, and the resulting suggestions are displayed to you.</p>
          <p className="text-sm text-yellow-300/80 mt-2"><strong>Note:</strong> Generative AI models may produce inaccurate or irrelevant outputs (“hallucinations”). Please review all suggestions carefully before applying them.</p>
        </div>
      ),
    }
  ];

  return (
    <DynamicBackground>
      <Header onHomeClick={onHomeClick} />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <TextHover as="h1" className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-lg">
            How It Works: A Technical Deep Dive
          </TextHover>
          <p className="text-xl text-white/90 max-w-3xl mx-auto drop-shadow-md mt-4">
            Understand the sophisticated technology powering your resume analysis.
          </p>
        </div>

        <div className="space-y-8">
          {technicalSections.map((section, index) => (
            <Card key={index} className="p-8 border border-white/20 shadow-xl bg-white/10 backdrop-blur-md">
              <div className="flex items-start space-x-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
                  <section.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold mb-3 text-white">{section.title}</h3>
                  <div className="text-base text-white/80">{section.content}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center mt-16">
          <TextHover as="h2" className="text-3xl font-bold mb-4 text-white drop-shadow-lg">Ready to Get Started?</TextHover>
          <p className="text-white/90 max-w-2xl mx-auto drop-shadow-md">
            Leverage our advanced AI to unlock your resume's full potential.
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
