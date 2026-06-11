export const auth = {
  setTokens(accessToken, refreshToken) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    window.dispatchEvent(new Event('authStateChanged')); // ✅ Уведомляем приложение
  },

  getToken() {
    return localStorage.getItem('accessToken');
  },

  clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.dispatchEvent(new Event('authStateChanged')); // ✅ Уведомляем приложение
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};