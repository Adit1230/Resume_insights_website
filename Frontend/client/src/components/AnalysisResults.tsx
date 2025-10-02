import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Download, TrendingUp, Users, FileText, Sparkles, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ClassificationResult {
  field: string;
  confidence: number;
}

interface SkillMatch {
  skill: string;
  category: string;
  matched: boolean;
}

interface ProjectSuggestion {
  project_title: string;
  suggestions: string;
}

interface WhitespaceSuggestion {
  pointer: string;
  alternate_wording: string;
}

interface AnalysisData {
  topClassifications: ClassificationResult[];
  skills: SkillMatch[];
  projectSuggestions: ProjectSuggestion[];
  whitespaceSuggestions: WhitespaceSuggestion[];
}

interface AnalysisResultsProps {
  data: AnalysisData;
  onStartOver: () => void;
  onDownload?: () => void;
}

export default function AnalysisResults({ data, onStartOver, onDownload }: AnalysisResultsProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownloadReport = () => {
    const input = reportRef.current;
    if (!input) {
      return;
    }

    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = pdfWidth / canvasWidth;
      const imgHeight = canvasHeight * ratio;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save('resume-analysis-report.pdf');
    });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.75) return 'text-green-500';
    if (confidence >= 0.4) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getProgressColor = (confidence: number) => {
    if (confidence >= 0.75) return 'bg-green-500';
    if (confidence >= 0.4) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6" ref={reportRef}>
      {/* Analysis Complete Header */}
      <Card className="p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2" data-testid="text-analysis-complete">Analysis Complete!</h1>
          <p className="text-muted-foreground">
            Here are your personalized insights and recommendations
          </p>
        </div>
      </Card>

      {/* Job Field Predictions */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/10 rounded">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Top 3 Job Field Predictions</h2>
        </div>
        
        <div className="space-y-4">
          {data.topClassifications.map((classification, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs px-2 py-1">
                    Rank {index + 1}
                  </Badge>
                  <span className="font-medium" data-testid={`text-field-${index + 1}`}>
                    {classification.field}
                  </span>
                </div>
                <span 
                  className={cn("font-semibold", getConfidenceColor(classification.confidence))}
                  data-testid={`text-confidence-${index + 1}`}
                >
                  {(classification.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <div className="relative">
                <Progress 
                  value={classification.confidence * 100} 
                  className="h-2"
                />
                <div 
                  className={cn(
                    "absolute top-0 left-0 h-2 rounded-full transition-all",
                    getProgressColor(classification.confidence)
                  )}
                  style={{ width: `${classification.confidence * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Whitespace & Wording Suggestions */}
      {data.whitespaceSuggestions.length > 0 && (
        <Card className="p-6">
           <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-yellow-500/10 rounded">
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
            <h2 className="text-xl font-semibold">Whitespace & Wording Suggestions</h2>
          </div>
          <div className="space-y-4">
            {data.whitespaceSuggestions.map((suggestion, index) => (
              <Card key={index} className="p-4 bg-muted/30">
                <h4 className="font-medium mb-2">Suggestion for point:</h4>
                <div className="bg-background p-3 rounded border mb-3">
                  <p className="text-sm" data-testid={`text-original-${index}`}>
                    "{suggestion.pointer}"
                  </p>
                </div>
                <h4 className="font-medium mb-2">Alternate Wording:</h4>
                <div className="bg-green-500/5 p-3 rounded border">
                  <p className="text-sm" data-testid={`text-suggestion-${index}`}>
                    {suggestion.alternate_wording}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {/* Project Follow-up Ideas */}
      {data.projectSuggestions.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-500/10 rounded">
              <Lightbulb className="w-5 h-5 text-blue-500" />
            </div>
            <h2 className="text-xl font-semibold">Project Follow-up Ideas</h2>
          </div>
          <div className="space-y-4">
            {data.projectSuggestions.map((project, index) => (
              <Card key={index} className="p-4 bg-muted/30">
                <h4 className="font-medium mb-2" data-testid={`text-project-title-${index}`}>
                  Project: "{project.project_title}"
                </h4>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm whitespace-pre-line" data-testid={`text-project-suggestions-${index}`}>
                    {project.suggestions}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {/* Skills Analysis */}
      {data.skills.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Skills Analysis</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {data.skills.slice(0, 20).map((skill, index) => (
              <Badge
                key={index}
                variant={skill.matched ? "default" : "secondary"}
                className={cn(
                  "text-xs",
                  skill.matched ? "bg-green-500/20 text-green-500 border-green-500/30" : ""
                )}
                data-testid={`badge-skill-${index}`}
              >
                {skill.skill}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Footer with Buttons */}
      <div className="flex flex-col items-center gap-4 pt-6">
        {onDownload && (
          <Button 
            onClick={handleDownloadReport} 
            data-testid="button-download"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>
        )}
        <Button 
          onClick={onStartOver}
          data-testid="button-start-over"
          size="lg"
          className="w-full max-w-xs bg-green-500 text-white hover:bg-green-600"
        >
          Analyze Another Resume
        </Button>
      </div>
    </div>
  );
}
