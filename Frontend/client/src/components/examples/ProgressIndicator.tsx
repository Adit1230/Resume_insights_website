import { useState, useEffect } from 'react';
import ProgressIndicator from '../ProgressIndicator';

export default function ProgressIndicatorExample() {
  const [progress, setProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const steps = [
    {
      id: 'upload',
      label: 'Processing PDF',
      description: 'Extracting text and structure from your resume',
      status: 'completed' as const
    },
    {
      id: 'extract',
      label: 'Analyzing Skills',
      description: 'Identifying technical and soft skills using AI',
      status: 'completed' as const
    },
    {
      id: 'classify',
      label: 'Job Field Classification',
      description: 'Predicting best-fit job categories using ML models',
      status: 'active' as const
    },
    {
      id: 'suggestions',
      label: 'Generating Suggestions',
      description: 'Creating personalized improvement recommendations',
      status: 'pending' as const
    },
    {
      id: 'complete',
      label: 'Finalizing Report',
      description: 'Compiling your comprehensive analysis report',
      status: 'pending' as const
    }
  ];

  const [currentSteps, setCurrentSteps] = useState(steps);
  const [message, setMessage] = useState('Processing your resume with advanced AI models...');

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = Math.min(prev + 2, 75); // Progress to 75% for demo
        
        // Update step status based on progress
        const stepIndex = Math.floor(newProgress / 20);
        if (stepIndex !== currentStepIndex && stepIndex < steps.length) {
          setCurrentStepIndex(stepIndex);
          
          const updatedSteps = steps.map((step, index) => {
            if (index < stepIndex) {
              return { ...step, status: 'completed' as const };
            } else if (index === stepIndex) {
              return { ...step, status: 'active' as const };
            } else {
              return { ...step, status: 'pending' as const };
            }
          });
          
          setCurrentSteps(updatedSteps);
          
          // Update message based on current step
          const messages = [
            'Processing your resume with advanced AI models...',
            'Analyzing technical skills and experience...',
            'Running job field classification algorithms...',
            'Generating personalized improvement suggestions...',
            'Finalizing your comprehensive analysis report...'
          ];
          
          if (stepIndex < messages.length) {
            setMessage(messages[stepIndex]);
          }
        }
        
        return newProgress;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentStepIndex]);

  return (
    <div className="p-8 bg-background min-h-screen">
      <ProgressIndicator
        steps={currentSteps}
        currentProgress={progress}
        message={message}
      />
    </div>
  );
}