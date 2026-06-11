import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import TaskModal from '../components/TaskModal';
import ProjectModal from '../components/ProjectModal'; // ✅ Импортируем модалку проекта
import CommentsSection from '../components/CommentsSection';
import AttachmentsSection from '../components/AttachmentsSection';
import { fetchUserName } from '../utils/userFetcher';

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Состояния для задач
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  
  // ✅ Состояния для редактирования проекта
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  
  // Состояния для комментариев и вложений
  const [showComments, setShowComments] = useState(null);
  const [showAttachments, setShowAttachments] = useState(null);
  const [ownerName, setOwnerName] = useState('');

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const fetchData = async () => {
    try {
      const projectRes = await api.get(`/projects/${projectId}`);
      const projectData = projectRes.data.project;
      setProject(projectData);

      if (projectData.ownerUserId) {
        const name = await fetchUserName(projectData.ownerUserId);
        setOwnerName(name);
      }

      const tasksRes = await api.get(`/projects/${projectId}/tasks`);
      setTasks(tasksRes.data.tasks || []);
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleOpenEditTask = (task, e) => {
    e.stopPropagation();
    setEditingTask(task);
    setShowTaskModal(true);
  };

  // ✅ Открытие модалки редактирования проекта
  const handleOpenEditProject = () => {
    setEditingProject(project);
    setShowProjectModal(true);
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Удалить проект?')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      navigate('/projects');
    } catch (err) {
      setError('Не удалось удалить проект');
    }
  };

  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    if (!window.confirm('Удалить задачу?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchData();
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

  if (error || !project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-100 text-red-700 rounded mb-4">
          {error || 'Проект не найден'}
        </div>
        <Link to="/projects" className="text-blue-500 hover:underline">
          ← Назад к проектам
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="project-detail-page">
      <div className="mb-6">
        <Link to="/projects" className="text-blue-500 hover:underline">
          ← Назад к проектам
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{project.title}</h1>
            <p className="text-gray-600 mt-2">{project.description || 'Нет описания'}</p>
          </div>
          
          {/* ✅ Группа кнопок управления проектом */}
          <div className="flex gap-2">
            <button
              onClick={handleOpenEditProject}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
              data-testid="edit-project-button"
            >
              Редактировать
            </button>
            <button
              onClick={handleDeleteProject}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
              data-testid="delete-project-button"
            >
              Удалить проект
            </button>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-500">
          <p>Владелец: <span className="font-medium text-gray-700">{ownerName || 'Загрузка...'}</span></p>
          <p>Создан: {new Date(project.createdAt).toLocaleDateString('ru-RU')}</p>
        </div>
      </div>

      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">Задачи ({tasks.length})</h2>
        <button
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          data-testid="create-task-button"
          onClick={handleOpenCreateTask}
        >
          + Новая задача
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-8 text-gray-500 bg-white rounded-lg">
          В этом проекте пока нет задач
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="task-list">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition relative"
              data-testid={`task-card-${task.id}`}
            >
              <div className="absolute top-3 right-3 flex gap-1 z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAttachments(showAttachments === task.id ? null : task.id);
                  }}
                  className="p-1.5 text-gray-400 hover:text-purple-500 hover:bg-gray-100 rounded transition"
                  data-testid={`attachments-task-button-${task.id}`}
                  title="Вложения"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowComments(showComments === task.id ? null : task.id);
                  }}
                  className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-gray-100 rounded transition"
                  data-testid={`comments-task-button-${task.id}`}
                  title="Комментарии"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </button>
                <button
                  onClick={(e) => handleOpenEditTask(task, e)}
                  className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded transition"
                  data-testid={`edit-task-button-${task.id}`}
                  title="Редактировать"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={(e) => handleDeleteTask(task.id, e)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded transition"
                  data-testid={`delete-task-button-${task.id}`}
                  title="Удалить"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex justify-between items-start mb-2 pr-20">
                <h3 className="font-semibold text-gray-800">
                  <span
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="cursor-pointer hover:text-blue-600"
                  >
                    {task.title}
                  </span>
                </h3>
              </div>

              <div className="mb-3">
                <span className={`px-2 py-1 text-xs rounded ${
                  task.status === 'done' ? 'bg-green-100 text-green-700' :
                  task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {task.status === 'todo' ? 'To Do' :
                   task.status === 'in_progress' ? 'In Progress' : 'Done'}
                </span>
              </div>

              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {task.description || 'Нет описания'}
              </p>

              <div className="flex justify-between items-center text-xs text-gray-500">
                <span className={`px-2 py-1 rounded ${
                  task.priority === 'high' ? 'bg-red-100 text-red-700' :
                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {task.priority === 'low' ? 'Низкий' :
                   task.priority === 'medium' ? 'Средний' : 'Высокий'}
                </span>
                {task.estimatedTime && (
                  <span>⏱ {task.estimatedTime}</span>
                )}
              </div>

              {showComments === task.id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                    <CommentsSection
                      taskId={task.id}
                      onClose={() => setShowComments(null)}
                    />
                  </div>
                </div>
              )}

              {showAttachments === task.id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                    <AttachmentsSection
                      taskId={task.id}
                      onClose={() => setShowAttachments(null)}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ✅ Модалка редактирования задачи */}
      {showTaskModal && (
        <TaskModal
          projectId={projectId}
          task={editingTask}
          onClose={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
          onSuccess={() => {
            fetchData();
            setShowTaskModal(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* ✅ Модалка редактирования проекта */}
      {showProjectModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => {
            setShowProjectModal(false);
            setEditingProject(null);
          }}
          onSuccess={() => {
            fetchData(); // ✅ Перезагружаем данные проекта
            setShowProjectModal(false);
            setEditingProject(null);
          }}
        />
      )}
    </div>
  );
}