import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { auth } from '../auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

const handleSubmit = async (e) => {
  e.preventDefault(); // ✅ КРИТИЧНО ВАЖНО: отменяет стандартную перезагрузку формы
  setError('');
  setLoading(true);

  try {
    const response = await api.post('/authentication/login', { email, password });
    auth.setTokens(response.data.token.accessToken, response.data.token.refreshToken);
    navigate('/projects');
  } catch (err) {
    console.error('Login error:', err);
    
    // ✅ Берём детальную ошибку от бэкенда или ставим заглушку
    const detail = err.response?.data?.detail;
    setError(typeof detail === 'string' ? detail : 'Неверный email или пароль');
  } finally {
    setLoading(false); // ✅ Гарантированно выключаем спиннер даже при ошибке
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" data-testid="login-page">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Вход</h2>

        <form onSubmit={handleSubmit} data-testid="login-form">
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="email-input"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="password-input"
              required
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded" data-testid="error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
            data-testid="login-button"
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>

          <p className="mt-4 text-center text-gray-600">
  Нет аккаунта?{' '}
  <Link to="/register" className="text-blue-500 hover:underline" data-testid="register-link">
    Зарегистрироваться
  </Link>
</p>
        </form>
      </div>
    </div>
  );
}