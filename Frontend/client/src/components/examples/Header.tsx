import { useState } from 'react';
import Header from '../Header';

export default function HeaderExample() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleThemeToggle = () => {
    setIsDarkMode(prev => !prev);
    console.log('Theme toggled to:', !isDarkMode ? 'dark' : 'light');
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-background">
        <Header 
          onThemeToggle={handleThemeToggle} 
          isDarkMode={isDarkMode} 
        />
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Header Component Demo</h2>
            <p className="text-muted-foreground mb-4">
              This header includes branding, navigation, and theme switching functionality.
              Click the theme toggle button to see dark/light mode in action.
            </p>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">Features Demonstrated:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Sticky header with backdrop blur</li>
                  <li>• Brand logo and navigation</li>
                  <li>• Dark/light theme toggle</li>
                  <li>• Responsive design</li>
                  <li>• Professional styling</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}