import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import SplashScreen from './components/SplashScreen';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import BookingPage from './pages/BookingPage';
import AdminDashboard from './pages/AdminDashboard';
import { ThemeProvider } from './contexts/ThemeContext';
import { ParkingProvider } from './contexts/ParkingContext';
import { NotificationProvider } from './components/NotificationSystem';

function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <ParkingProvider>
          <Router>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<SplashScreen />} />
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/map" element={<MapPage />} />
                  <Route path="/booking/:parkingId" element={<BookingPage />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                </Routes>
              </AnimatePresence>
            </div>
          </Router>
        </ParkingProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
