// ui/src/utils/userFetcher.js
import api from '../api';

/**
 * Получает отображаемое имя пользователя по ID напрямую с бэкенда
 * @param {string} userId - UUID пользователя
 * @returns {Promise<string>} - "Имя Фамилия" или "Пользователь"
 */
export async function fetchUserName(userId) {
  if (!userId) return 'Неизвестный';
  
  try {
    const response = await api.get(`/users/${userId}`);
    const user = response.data.user;
    
    // ✅ Формируем имя из firstName + lastName
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';
    const fullName = `${firstName} ${lastName}`.trim();
    
    return fullName || 'Пользователь';
  } catch (error) {
    console.warn(`Failed to fetch user ${userId}:`, error);
    return 'Неизвестный';
  }
}