import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import AthleteRegistration from "@/pages/athlete-registration";
import EventRegistration from "@/pages/event-registration";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/register/athlete" component={AthleteRegistration} />
      <Route path="/register/event" component={EventRegistration} />
      {/* Canonical route names per Governance Document v1.0 (aliases) */}
      <Route path="/athlete-registration" component={AthleteRegistration} />
      <Route path="/event-registration" component={EventRegistration} />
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
