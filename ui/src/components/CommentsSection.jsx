import { useState, useEffect } from 'react';
import api from '../api';
import { fetchUserName } from '../utils/userFetcher';

export default function CommentsSection({ taskId, onClose }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [authorNames, setAuthorNames] = useState({});

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}/comments`);
      const commentsData = response.data.comments || [];
      setComments(commentsData);

      await loadAuthorNames(commentsData.map(c => c.authorUserId || c.uploadedBy));
    } catch (err) {
      console.error('Fetch comments error:', err);
      setError('Не удалось загрузить комментарии');
    } finally {
      setLoading(false);
    }
  };

  const loadAuthorNames = async (userIds) => {
    const uniqueIds = [...new Set(userIds)].filter(Boolean);
    const names = {};
    
    for (const userId of uniqueIds) {
      names[userId] = await fetchUserName(userId);
    }
    
    setAuthorNames(prev => ({ ...prev, ...names }));
  };

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await api.post(`/tasks/${taskId}/comments`, {
        content: newComment.trim(),
      });
      setNewComment('');
      fetchComments();
    } catch (err) {
      console.error('Create comment error:', err.response?.data);
      setError('Не удалось создать комментарий');
    }
  };

  const handleOpenEdit = (comment) => {
    setEditingComment(comment);
    setEditContent(comment.content);
  };

  const handleUpdateComment = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    try {
      await api.patch(`/comments/${editingComment.id}`, {
        content: editContent.trim(),
      });
      setEditingComment(null);
      fetchComments();
    } catch (err) {
      console.error('Update comment error:', err.response?.data);
      setError('Не удалось обновить комментарий');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Удалить комментарий?')) return;

    try {
      await api.delete(`/comments/${commentId}`);
      fetchComments();
    } catch (err) {
      console.error('Delete comment error:', err);
      setError('Не удалось удалить комментарий');
    }
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-4" data-testid="comments-section">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Комментарии ({comments.length})
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded" data-testid="error-message">
          {error}
        </div>
      )}

      <div className="space-y-3 mb-4" data-testid="comments-list">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Нет комментариев</p>
        ) : (
          comments.map((comment) => {
            const authorId = comment.authorUserId || comment.uploadedBy;
            const displayName = authorNames[authorId] || 'Загрузка...';
            
            return (
              <div
                key={comment.id}
                className="bg-gray-50 rounded-lg p-3"
                data-testid={`comment-${comment.id}`}
              >
                {editingComment?.id !== comment.id ? (
                  <>
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-xs text-gray-500">
                        {/* ✅ Имя автора из API */}
                        <span className="font-medium text-gray-700">{displayName}</span>
                        <span className="mx-2">•</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleOpenEdit(comment)}
                          className="p-1 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded"
                          data-testid={`edit-comment-button-${comment.id}`}
                          title="Редактировать"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded"
                          data-testid={`delete-comment-button-${comment.id}`}
                          title="Удалить"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                  </>
                ) : (
                  <form onSubmit={handleUpdateComment}>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                      data-testid="edit-comment-textarea"
                      rows={3}
                      required
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm" data-testid="save-comment-button">Сохранить</button>
                      <button type="button" onClick={handleCancelEdit} className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm" data-testid="cancel-edit-button">Отмена</button>
                    </div>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleCreateComment} data-testid="create-comment-form">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
          data-testid="new-comment-textarea"
          placeholder="Напишите комментарий..."
          rows={3}
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          data-testid="submit-comment-button"
        >
          Отправить
        </button>
      </form>

      {onClose && (
        <button
          onClick={onClose}
          className="mt-4 w-full px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          data-testid="close-comments-button"
        >
          Закрыть
        </button>
      )}
    </div>
  );
}