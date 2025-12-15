import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PlantProvider } from "@/lib/plant-context";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import Dashboard from "@/pages/Dashboard";
import Analytics from "@/pages/Analytics";
import AccessControl from "@/pages/AccessControl";
import Messaging from "@/pages/Messaging";
import Settings from "@/pages/Settings";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/analysis" component={Analytics} />
        <Route path="/access" component={AccessControl} />
        <Route path="/messaging" component={Messaging} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PlantProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </PlantProvider>
    </QueryClientProvider>
  );
}

export default App;
