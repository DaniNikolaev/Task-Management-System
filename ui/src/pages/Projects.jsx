// ui/src/pages/Projects.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import ProjectModal from '../components/ProjectModal';
import { fetchUserName } from '../utils/userFetcher';// ← Импортируй хелпер

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [ownerNames, setOwnerNames] = useState({}); // ← Состояние для имён
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      const projectsData = response.data.projects || [];
      setProjects(projectsData);
      
      // ✅ Загружаем имена владельцев для всех проектов
      await loadOwnerNames(projectsData.map(p => p.ownerUserId));
    } catch (err) {
      console.error('Fetch projects error:', err);
      setError('Не удалось загрузить проекты');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Функция загрузки имён пользователей
  const loadOwnerNames = async (userIds) => {
    const uniqueIds = [...new Set(userIds)].filter(Boolean);
    const names = {};
    
    for (const userId of uniqueIds) {
      names[userId] = await fetchUserName(userId);
    }
    
    setOwnerNames(prev => ({ ...prev, ...names }));
  };

  const handleOpenCreate = () => {
    setEditingProject(null);
    setShowModal(true);
  };

  const handleOpenEdit = (project, e) => {
    e.stopPropagation();
    setEditingProject(project);
    setShowModal(true);
  };

  const handleDelete = async (projectId, e) => {
    e.stopPropagation();
    if (!window.confirm('Удалить проект?')) return;
    try {
      await api.delete(`/projects/${projectId}`);
      fetchProjects();
    } catch (err) {
      setError('Не удалось удалить проект');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="projects-page">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Проекты</h2>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          data-testid="create-project-button"
        >
          + Новый проект
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded" data-testid="error-message">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="project-list">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition relative"
            data-testid={`project-card-${project.id}`}
          >
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button
                onClick={(e) => handleOpenEdit(project, e)}
                className="p-1 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded"
                data-testid={`edit-project-button-${project.id}`}
                title="Редактировать"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={(e) => handleDelete(project.id, e)}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded"
                data-testid={`delete-project-button-${project.id}`}
                title="Удалить"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            <h3 
              className="text-xl font-semibold text-gray-800 mb-2 pr-16 cursor-pointer hover:text-blue-500"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              {project.title}
            </h3>
            <p className="text-gray-600 mb-4">{project.description || 'Нет описания'}</p>
            
            <div className="text-sm text-gray-500 space-y-1">
              {/* ✅ Отображаем имя из API */}
              <p>Владелец: <span className="font-medium text-gray-700">{ownerNames[project.ownerUserId] || 'Загрузка...'}</span></p>
              <p>Создан: {new Date(project.createdAt).toLocaleDateString('ru-RU')}</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
          onSuccess={() => {
            fetchProjects();
            setShowModal(false);
            setEditingProject(null);
          }}
        />
      )}
    </div>
  );
}