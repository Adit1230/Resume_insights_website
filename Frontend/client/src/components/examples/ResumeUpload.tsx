import { useState } from 'react';
import ResumeUpload from '../ResumeUpload';

export default function ResumeUploadExample() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileSelect = (file: File) => {
    console.log('File selected:', file.name);
    setSelectedFile(file);
  };

  const handleAnalyze = () => {
    console.log('Analyze triggered');
    setIsAnalyzing(true);
    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      console.log('Analysis complete');
    }, 3000);
  };

  const handleRemoveFile = () => {
    console.log('File removed');
    setSelectedFile(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="p-8 bg-background min-h-screen">
      <ResumeUpload
        onFileSelect={handleFileSelect}
        onAnalyze={handleAnalyze}
        isAnalyzing={isAnalyzing}
        selectedFile={selectedFile}
        onRemoveFile={handleRemoveFile}
      />
    </div>
  );
}