import { lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { LanguageProvider } from "./lib/i18n";
import NotFound from "./pages/NotFound";

const Index = lazy(() => import("./pages/Index"));
const Analytics = lazy(() => import("./pages/Analytics"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const AreaBattle = lazy(() => import("./pages/AreaBattle"));
const LifestyleCalculator = lazy(() => import("./pages/LifestyleCalculator"));
const ExploreMap = lazy(() => import("./pages/ExploreMap"));
const Restaurants = lazy(() => import("./pages/Restaurants"));
const RealEstate = lazy(() => import("./pages/RealEstate"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <Toaster />
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/area-battle" element={<AreaBattle />} />
            <Route path="/explore" element={<ExploreMap />} />
            <Route path="/lifestyle" element={<LifestyleCalculator />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/real-estate" element={<RealEstate />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/cookies" element={<CookiePolicy />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
