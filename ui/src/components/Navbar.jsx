import { useNavigate } from 'react-router-dom';
import { auth } from '../auth';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.clearTokens();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <h1
            onClick={() => navigate('/projects')}
            className="text-xl font-bold text-gray-800 cursor-pointer"
            data-testid="projects-link"
          >
            Task Management
          </h1>
        <div className="flex items-center gap-2">
          {/* ✅ Ссылка на профиль */}
          <button
            onClick={() => navigate('/profile')}
            className="px-3 py-2 text-gray-600 hover:text-blue-500 hover:bg-gray-100 rounded transition font-bold text-sm"
            data-testid="profile-link"
          >
             Профиль
          </button>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          data-testid="logout-button"
        >
          Выйти
        </button>
        </div>
      </div>
    </nav>
  );
}