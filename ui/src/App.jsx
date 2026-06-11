import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './auth';
import Login from './pages/Login';
import Register from './pages/Register';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import TaskDetail from './pages/TaskDetail';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  // ✅ Реактивное состояние авторизации
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // 1. Проверяем при первой загрузке
    setIsAuthenticated(auth.isAuthenticated());

    // 2. Слушаем изменения от auth.js
    const handleAuthChange = () => setIsAuthenticated(auth.isAuthenticated());
    window.addEventListener('authStateChanged', handleAuthChange);
    
    // Очистка слушателя при размонтировании
    return () => window.removeEventListener('authStateChanged', handleAuthChange);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        {/* ✅ Используем состояние, а не прямой вызов функции */}
        {isAuthenticated && <Navbar />}
        
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
          <Route path="/projects/:projectId" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
          <Route path="/tasks/:taskId" element={<ProtectedRoute><TaskDetail /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/projects" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;