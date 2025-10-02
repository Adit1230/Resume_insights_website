import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Interactive, ButtonGlow } from '@/components/DynamicBackground';

interface ResumeUploadProps {
  onFileSelect: (file: File) => void;
  onAnalyze: () => void;
  isAnalyzing?: boolean;
  selectedFile?: File | null;
  onRemoveFile?: () => void;
}

export default function ResumeUpload({ 
  onFileSelect, 
  onAnalyze, 
  isAnalyzing = false, 
  selectedFile,
  onRemoveFile 
}: ResumeUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);
    
    const files = Array.from(e.dataTransfer.files);
    const file = files[0];
    
    if (file && file.type === 'application/pdf') {
      onFileSelect(file);
    } else {
      setError('Please upload a PDF file only.');
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      onFileSelect(file);
    } else {
      setError('Please upload a PDF file only.');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemoveFile?.();
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Upload Area */}
      <Card 
        className={cn(
          "p-8 bg-white/10 backdrop-blur-md border-white/20 shadow-xl transition-all",
          isDragOver && "border-blue-400 bg-blue-500/20",
          !selectedFile && "hover:border-yellow-400 hover:bg-yellow-500/20 cursor-pointer"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !selectedFile && fileInputRef.current?.click()}
        data-testid="upload-dropzone"
      >
        <div className="flex flex-col items-center justify-center text-center h-full">
          {!selectedFile ? (
            <div className="flex flex-col items-center justify-center">
              <Upload className="w-12 h-12 mx-auto mb-4 text-white" />
              <h3 className="text-lg font-semibold mb-2 text-white">Upload Your Resume</h3>
              <p className="text-white/80 mb-4">
                Drag and drop your resume here, or click to browse
              </p>
              <p className="text-xs text-white/70 mt-2">
                PDF files only, max 10MB
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3 text-left">
                <FileText className="w-8 h-8 text-white" />
                <div>
                  <p className="font-medium text-white break-all" data-testid="text-filename">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-white/80" data-testid="text-filesize">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <Interactive>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRemoveFile}
                  className="ml-4"
                  data-testid="button-remove-file"
                >
                  <X className="w-5 h-5 text-white" />
                </Button>
              </Interactive>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          data-testid="input-file"
        />
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="p-4 border-red-400/50 bg-red-500/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 text-white">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium" data-testid="text-error">{error}</span>
          </div>
        </Card>
      )}

      {/* Analyze Button */}
      {selectedFile && (
        <Interactive>
          <Button 
            onClick={onAnalyze} 
            disabled={isAnalyzing} 
            className="w-full"
            size="lg"
            data-testid="button-analyze"
          >
            {isAnalyzing ? 'Analyzing Resume...' : 'Analyze My Resume'}
          </Button>
        </Interactive>
      )}
    </div>
  );
}
