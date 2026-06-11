import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import CommentsSection from '../components/CommentsSection';
import AttachmentsSection from '../components/AttachmentsSection';
import TaskModal from '../components/TaskModal'; // ✅ Импортируем существующую модалку

export default function TaskDetail() {
  const { taskId } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // ✅ Состояние для модального окна редактирования
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchData();
  }, [taskId]);

  const fetchData = async () => {
    try {
      const taskRes = await api.get(`/tasks/${taskId}`);
      const taskData = taskRes.data.task;
      setTask(taskData);

      const projectId = taskData.projectId || taskData.relatedProjectId;
      if (projectId) {
        const projectRes = await api.get(`/projects/${projectId}`);
        setProject(projectRes.data.project);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Не удалось загрузить данные задачи');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditTask = () => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Удалить задачу?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      if (project) {
        navigate(`/projects/${project.id}`);
      } else {
        navigate('/projects');
      }
    } catch (err) {
      setError('Не удалось удалить задачу');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-100 text-red-700 rounded mb-4" data-testid="error-message">
          {error || 'Задача не найдена'}
        </div>
        {project ? (
          <Link to={`/projects/${project.id}`} className="text-blue-500 hover:underline">
            ← Назад к проекту
          </Link>
        ) : (
          <Link to="/projects" className="text-blue-500 hover:underline">
            ← Назад к проектам
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="task-detail-page">
      {/* Хлебные крошки */}
      <div className="mb-6">
        {project ? (
          <Link to={`/projects/${project.id}`} className="text-blue-500 hover:underline">
            ← Назад к проекту
          </Link>
        ) : (
          <Link to="/projects" className="text-blue-500 hover:underline">
            ← Назад к проектам
          </Link>
        )}
      </div>

      {/* Заголовок задачи */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{task.title}</h1>
            <p className="text-gray-600 mt-2">{task.description || 'Нет описания'}</p>
          </div>
          
          {/* ✅ Группа кнопок управления */}
          <div className="flex gap-2">
            <button
              onClick={handleOpenEditTask}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
              data-testid="edit-task-button"
            >
              Редактировать
            </button>
            <button
              onClick={handleDeleteTask}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
              data-testid="delete-task-button"
            >
              Удалить задачу
            </button>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Статус:</p>
            <p className={`text-lg font-semibold ${
              task.status === 'done' ? 'text-green-700' :
              task.status === 'in_progress' ? 'text-blue-700' :
              'text-gray-700'
            }`}>
              {task.status === 'todo' ? 'To Do' :
               task.status === 'in_progress' ? 'In Progress' : 'Done'}
            </p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-500">Приоритет:</p>
            <p className={`text-lg font-semibold ${
              task.priority === 'high' ? 'text-red-700' :
              task.priority === 'medium' ? 'text-yellow-700' :
              'text-green-700'
            }`}>
              {task.priority === 'low' ? 'Низкий' :
               task.priority === 'medium' ? 'Средний' : 'Высокий'}
            </p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-500">Оценка времени:</p>
            <p className="text-lg font-semibold text-gray-700">
              {task.estimatedTime || 'Не указано'}
            </p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-500">Проект:</p>
            <p className="text-lg font-semibold text-gray-700">
              {project?.title || 'Не указано'}
            </p>
          </div>
        </div>
        
        <div className="mt-4 text-sm text-gray-500 border-t pt-4">
          <p>Создано: {new Date(task.createdAt).toLocaleDateString('ru-RU')}</p>
          {task.updatedAt && (
            <p>Обновлено: {new Date(task.updatedAt).toLocaleDateString('ru-RU')}</p>
          )}
        </div>
      </div>

      {/* ✅ Комментарии и вложения — рядом (две колонки) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6" data-testid="comments-column">
          <CommentsSection taskId={task.id} />
        </div>
        <div className="bg-white rounded-lg shadow-md p-6" data-testid="attachments-column">
          <AttachmentsSection taskId={task.id} />
        </div>
      </div>

      {/* ✅ Модальное окно редактирования задачи */}
      {showTaskModal && (
        <TaskModal
          projectId={project?.id || ''} // Передаём ID проекта (нужен для создания, для редактирования не используется)
          task={editingTask}
          onClose={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
          onSuccess={() => {
            fetchData(); // ✅ Обновляем данные задачи после успешного сохранения
            setShowTaskModal(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
}