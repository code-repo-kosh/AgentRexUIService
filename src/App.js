import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Login from './components/Login/Login';
import ScriptsDashboard from './components/ScriptsDashboard/ScriptsDashboard';
import AgentsDashboard from './components/AgentsDashboard/AgentsDashboard';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Default route - login page */}
            <Route path="/" element={<Login />} />
            
            {/* Protected routes */}
            <Route 
              path="/scripts" 
              element={
                <ProtectedRoute>
                  <ScriptsDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/agents" 
              element={
                <ProtectedRoute>
                  <AgentsDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
