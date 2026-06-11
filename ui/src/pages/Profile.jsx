// ui/src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { auth } from '../auth';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  useEffect(() => {
    if (isEditing && user) {
      setEditFirstName(user.firstName || '');
      setEditLastName(user.lastName || '');
      setEditEmail(user.email || '');
    }
  }, [isEditing, user]);

  const handleSave = async () => {
    try {
      const payload = {
        firstName: editFirstName,
        lastName: editLastName,
        email: editEmail,
      };
        const response = await api.patch(`/users/${user.id}`, payload);
      setUser(response.data.user);
      setIsEditing(false);
    } catch (err) {
      console.error('Save profile error:', err);
      setError('Не удалось сохранить профиль');
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/me');
      setUser(response.data.user);
    } catch (err) {
      console.error('Fetch profile error:', err);
      if (err.response?.status === 401) {
        auth.clearTokens();
        navigate('/login');
      } else {
        setError('Не удалось загрузить профиль');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch profile on component mount
  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-100 text-red-700 rounded mb-4" data-testid="error-message">
          {error || 'Профиль не найден'}
        </div>
        <button
          onClick={() => navigate('/projects')}
          className="text-blue-500 hover:underline"
        >
          ← Назад к проектам
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" data-testid="profile-page">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Мой профиль</h1>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
          >
            {isEditing ? 'Отмена' : 'Редактировать'}
          </button>
        </div>

      {/* Карточка профиля */}
      <div className="bg-white rounded-lg shadow-md p-6" data-testid="profile-card">
        <div className="flex items-start gap-6">
          {/* Аватар-заглушка */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-blue-600">
                {(user.firstName?.[0] || '') + (user.lastName?.[0] || '')}
              </span>
            </div>
          </div>

          {/* Информация */}
          <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editFirstName}
                      onChange={e => setEditFirstName(e.target.value)}
                      placeholder="Имя"
                      className="border rounded px-2 py-1 w-full"
                    />
                    <input
                      type="text"
                      value={editLastName}
                      onChange={e => setEditLastName(e.target.value)}
                      placeholder="Фамилия"
                      className="border rounded px-2 py-1 w-full"
                    />
                    <input
                      type="email"
                      value={editEmail}
                      onChange={e => setEditEmail(e.target.value)}
                      placeholder="Email"
                      className="border rounded px-2 py-1 w-full"
                    />
                    <button
                      onClick={handleSave}
                      className="px-3 py-1 bg-green-500 text-white rounded text-sm"
                    >
                      Сохранить
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-semibold text-gray-800 mb-1">
                      {user.firstName} {user.lastName}
                    </h2>
                    <p className="text-gray-600 mb-4">{user.email}</p>
                  </>
                )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">ID пользователя</p>
                <p className="font-mono text-gray-700 text-xs break-all" data-testid="profile-user-id">
                  {user.id}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Статус аккаунта</p>
                <p className={`font-medium ${user.isActive ? 'text-green-600' : 'text-red-600'}`} data-testid="profile-status">
                  {user.isActive ? 'Активен' : 'Неактивен'}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Дата регистрации</p>
                <p className="text-gray-700" data-testid="profile-created">
                  {new Date(user.createdAt).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              {user.updatedAt && (
                <div>
                  <p className="text-gray-500">Последнее обновление</p>
                  <p className="text-gray-700" data-testid="profile-updated">
                    {new Date(user.updatedAt).toLocaleDateString('ru-RU', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}