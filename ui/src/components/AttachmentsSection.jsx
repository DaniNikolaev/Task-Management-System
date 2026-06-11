import { useState, useEffect } from 'react';
import api from '../api';

export default function AttachmentsSection({ taskId, onClose }) {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // ✅ Состояние для модалки загрузки
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // ✅ Данные формы загрузки
  const [uploadFile, setUploadFile] = useState(null);
  const [filename, setFilename] = useState('');
  const [directory, setDirectory] = useState('');

  useEffect(() => {
    fetchAttachments();
  }, [taskId]);

  const fetchAttachments = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}/attachments`);
      setAttachments(response.data.attachments || []);
    } catch (err) {
      console.error('Fetch attachments error:', err);
      setError('Не удалось загрузить вложения');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadFile(file);
      setFilename(file.name);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setError('Выберите файл для загрузки');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('upload_file', uploadFile);
      formData.append('filename', filename || uploadFile.name);
      formData.append('directory', directory || 'attachments');

      await api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Файл успешно загружен!');
      
      // ✅ Очищаем форму и обновляем список
      setUploadFile(null);
      setFilename('');
      setDirectory('');
      
      // ✅ Закрываем модалку через небольшую задержку
      setTimeout(() => {
        setShowUploadModal(false);
        fetchAttachments();
      }, 1000);
      
    } catch (err) {
      console.error('Upload attachment error:', err.response?.data);
      setError(err.response?.data?.detail || 'Не удалось загрузить файл');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (attachmentId) => {
    if (!window.confirm('Удалить вложение?')) return;

    try {
      await api.delete(`/attachments/${attachmentId}`);
      fetchAttachments();
    } catch (err) {
      console.error('Delete attachment error:', err);
      setError('Не удалось удалить вложение');
    }
  };

  const handleDownload = (attachment) => {
    window.open(attachment.url, '_blank');
  };

  // ✅ Сброс формы при закрытии модалки
  const handleCloseModal = () => {
    setShowUploadModal(false);
    setUploadFile(null);
    setFilename('');
    setDirectory('');
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-4" data-testid="attachments-section">
      {/* ✅ Заголовок + кнопка загрузки */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Вложения ({attachments.length})
        </h3>
        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm transition"
          data-testid="open-upload-modal-button"
        >
          Загрузить вложение
        </button>
      </div>

      {/* ✅ Список вложений — всегда виден */}
      <div className="space-y-2" data-testid="attachments-list">
        {attachments.length === 0 ? (
          <p className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg">
            Нет вложений. Нажмите «Загрузить вложение», чтобы добавить файл.
          </p>
        ) : (
          attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="bg-gray-50 rounded-lg p-3 flex justify-between items-center hover:bg-gray-100 transition"
              data-testid={`attachment-${attachment.id}`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {/* Иконка файла */}
                <div className="flex-shrink-0 w-10 h-10 bg-white rounded border flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>

                {/* Информация */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate" title={attachment.filename}>
                    {attachment.filename}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(attachment.createdAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>

              {/* Кнопки действий */}
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => handleDownload(attachment)}
                  className="p-2 text-gray-400 hover:text-green-500 hover:bg-white rounded transition"
                  data-testid={`download-attachment-button-${attachment.id}`}
                  title="Скачать"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button
                  onClick={() => handleDelete(attachment.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded transition"
                  data-testid={`delete-attachment-button-${attachment.id}`}
                  title="Удалить"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ Модалка загрузки — показывается по клику на кнопку */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="upload-modal">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl">
            {/* Заголовок модалки */}
            <div className="flex justify-between items-center p-4 border-b">
              <h4 className="text-lg font-semibold text-gray-800">Загрузить вложение</h4>
              <button
                onClick={handleCloseModal}
                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                data-testid="close-modal-button"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Форма загрузки */}
            <form onSubmit={handleUpload} className="p-4 space-y-4" data-testid="upload-form">
              {error && (
                <div className="p-3 bg-red-100 text-red-700 rounded text-sm" data-testid="error-message">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="p-3 bg-green-100 text-green-700 rounded text-sm" data-testid="success-message">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Файл *</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="file-input"
                  disabled={uploading}
                  required
                />
                {uploadFile && (
                  <p className="text-xs text-gray-500 mt-1">
                    Выбран: {uploadFile.name} ({Math.round(uploadFile.size / 1024)} КБ)
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Имя файла (необязательно)</label>
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="filename-input"
                  placeholder="Оставьте пустым для использования имени файла"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Директория (необязательно)</label>
                <input
                  type="text"
                  value={directory}
                  onChange={(e) => setDirectory(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="directory-input"
                  placeholder="Например: documents, images"
                  disabled={uploading}
                />
              </div>

              {/* Кнопки */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded transition"
                  data-testid="cancel-upload-button"
                  disabled={uploading}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadFile}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  data-testid="submit-upload-button"
                >
                  {uploading ? '⏳ Загрузка...' : '📤 Загрузить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ✅ Кнопка "Закрыть" — только если передан onClose (для использования в модалке) */}
      {onClose && (
        <button
          onClick={onClose}
          className="mt-4 w-full px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
          data-testid="close-attachments-button"
        >
          Закрыть
        </button>
      )}
    </div>
  );
}