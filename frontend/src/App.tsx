import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { ApplicationFormPage } from './pages/ApplicationFormPage';
import { AssessmentResultPage } from './pages/AssessmentResultPage';
import { ExplainableAIPage } from './pages/ExplainableAIPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BayesianAnalysisPage } from './pages/BayesianAnalysisPage';
import { ApplicationHistoryPage } from './pages/ApplicationHistoryPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/apply" element={<ApplicationFormPage />} />
        <Route path="/assessment/:id?" element={<AssessmentResultPage />} />
        <Route path="/explain/:id?" element={<ExplainableAIPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/bayesian" element={<BayesianAnalysisPage />} />
        <Route path="/history" element={<ApplicationHistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
