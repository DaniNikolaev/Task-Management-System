import { useState, useEffect } from 'react';
import api from '../api';

export default function TaskModal({ projectId, task, onClose, onSuccess }) {
  const isEdit = !!task;  // ✅ Если task передан — режим редактирования

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    estimatedTime: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Заполняем форму данными задачи при редактировании
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        estimatedTime: task.estimatedTime || '',
      });
    }
  }, [task]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        // ✅ PATCH /api/v1/tasks/{task_id}
        await api.patch(`/tasks/${task.id}`, {
          title: formData.title,
          description: formData.description,
          status: formData.status,
          priority: formData.priority,
          estimatedTime: formData.estimatedTime || null,
        });
      } else {
        // ✅ POST /api/v1/projects/{project_id}/tasks
        await api.post(`/projects/${projectId}/tasks`, {
          title: formData.title,
          description: formData.description,
          status: formData.status,
          priority: formData.priority,
          estimatedTime: formData.estimatedTime || null,
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error(`${isEdit ? 'Update' : 'Create'} task error:`, err.response?.data);
      setError(err.response?.data?.detail || `Не удалось ${isEdit ? 'обновить' : 'создать'} задачу`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="task-modal">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4 text-gray-800">
          {isEdit ? 'Редактировать задачу' : 'Новая задача'}
        </h3>

        <form onSubmit={handleSubmit} data-testid="task-form">
          {/* Заголовок */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Заголовок</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="task-title-input"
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
              data-testid="task-description-input"
              rows={3}
              maxLength={2000}
            />
          </div>

          {/* Статус */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Статус</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="task-status-select"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Приоритет */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Приоритет</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="task-priority-select"
            >
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
          </div>

          {/* Оценка времени */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Оценка времени</label>
            <input
              type="text"
              name="estimatedTime"
              value={formData.estimatedTime}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              data-testid="task-estimated-time-input"
              placeholder="Например: 2h, 1d"
              maxLength={50}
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