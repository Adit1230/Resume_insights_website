import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import HowItWorks from "@/pages/HowItWorks";
import NotFound from "@/pages/not-found";

function Router() {
  const [location, setLocation] = useLocation();

  const handleHomeClick = () => {
    if (location === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setLocation('/');
    }
  }

  return (
    <Switch>
      <Route path="/">
        <Home onHomeClick={handleHomeClick} />
      </Route>
      <Route path="/how-it-works">
        <HowItWorks onHomeClick={handleHomeClick} />
      </Route>
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
