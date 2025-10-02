import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  description?: string;
}

interface ProgressIndicatorProps {
  steps: ProgressStep[];
  currentProgress?: number;
  message?: string;
}

export default function ProgressIndicator({ steps, currentProgress = 0, message }: ProgressIndicatorProps) {
  const getStepIcon = (status: ProgressStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-chart-2" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case 'active':
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
      default:
        return (
          <div className="w-5 h-5 rounded-full border-2 border-muted bg-background" />
        );
    }
  };

  const getStepTextColor = (status: ProgressStep['status']) => {
    switch (status) {
      case 'completed':
        return 'text-chart-2';
      case 'error':
        return 'text-destructive';
      case 'active':
        return 'text-primary font-medium';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Progress Bar */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Analyzing Your Resume</h3>
            <span className="text-sm text-muted-foreground" data-testid="text-progress-percent">
              {Math.round(currentProgress)}%
            </span>
          </div>
          
          <Progress value={currentProgress} className="h-2" />
          
          {message && (
            <p className="text-sm text-muted-foreground" data-testid="text-progress-message">
              {message}
            </p>
          )}
        </div>
      </Card>

      {/* Step-by-step Progress */}
      <Card className="p-6">
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-0.5">
                {getStepIcon(step.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p 
                    className={cn("font-medium", getStepTextColor(step.status))}
                    data-testid={`text-step-${index}-label`}
                  >
                    {step.label}
                  </p>
                  {step.status === 'active' && (
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                      <div className="w-1 h-1 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                      <div className="w-1 h-1 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                    </div>
                  )}
                </div>
                
                {step.description && (
                  <p 
                    className="text-sm text-muted-foreground mt-1"
                    data-testid={`text-step-${index}-description`}
                  >
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}