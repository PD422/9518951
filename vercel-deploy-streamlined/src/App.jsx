import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import './styles/mobile.css';

// 导入页面组件
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import MarketDataPage from './pages/MarketDataPage';
import RankingPage from './pages/RankingPage';
import RadarPage from './pages/RadarPage';
import VCRadarPage from './pages/VCRadarPage';
import DemoDayPage from './pages/DemoDayPage';
import FoundersPage from './pages/FoundersPage';
import ReferrerPage from './pages/ReferrerPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import InvestmentPage from './pages/InvestmentPage';
import PortfolioPage from './pages/PortfolioPage';

// 导入移动端组件
import MobileBottomNavigation from './components/MobileBottomNavigation';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="market-data" element={<MarketDataPage />} />
            <Route path="ranking" element={<RankingPage />} />
            <Route path="radar" element={<RadarPage />} />
            <Route path="vc-radar" element={<VCRadarPage />} />
            <Route path="demo-day" element={<DemoDayPage />} />
            <Route path="founders" element={<FoundersPage />} />
            <Route path="referrer" element={<ReferrerPage />} />
            <Route path="investment" element={<InvestmentPage />} />
            <Route path="portfolio" element={<PortfolioPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
        
        {/* 移动端底部导航 */}
        <MobileBottomNavigation />
      </div>
    </Router>
  );
}

export default App;
