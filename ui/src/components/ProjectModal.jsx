import { useState, useEffect } from 'react';
import api from '../api';

export default function ProjectModal({ project, onClose, onSuccess }) {
  const isEdit = !!project;  // ✅ Если project передан — режим редактирования

  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Заполняем форму данными проекта при редактировании
  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
      });
    }
  }, [project]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // ✅ PATCH /api/v1/projects/{project_id}
        await api.patch(`/projects/${project.id}`, {
          title: formData.title,
          description: formData.description,
        });
      } else {
        // ✅ POST /api/v1/projects
        await api.post('/projects', {
          title: formData.title,
          description: formData.description,
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error(`${isEdit ? 'Update' : 'Create'} project error:`, err.response?.data);
      setError(err.response?.data?.detail || `Не удалось ${isEdit ? 'обновить' : 'создать'} проект`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="project-modal">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4 text-gray-800">
          {isEdit ? 'Редактировать проект' : 'Новый проект'}
        </h3>

        <form onSubmit={handleSubmit} data-testid="project-form">
          {/* Заголовок */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Название</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="project-title-input"
              minLength={3}
              maxLength={250}
              required
            />
          </div>

          {/* Описание */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Описание</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="project-description-input"
              rows={3}
              maxLength={1000}
            />
          </div>

          {/* Ошибка */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded" data-testid="error-message">
              {error}
            </div>
          )}

          {/* Кнопки */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
              data-testid="cancel-button"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              data-testid="submit-button"
            >
              {loading ? 'Сохранение...' : (isEdit ? 'Обновить' : 'Создать')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}