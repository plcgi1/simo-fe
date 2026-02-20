import { writable } from 'svelte/store';
import { getMe } from '../services/api';

export const userProfile = writable(null);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const loadProfile = async (force = false) => {
  const now = Date.now();
  const lastUpdate = localStorage.getItem('profile_last_update');
  const cachedProfile = localStorage.getItem('user_profile');

  // Если данные есть в кеше и сутки еще не прошли — используем кеш
  if (!force && cachedProfile && lastUpdate && now - lastUpdate < ONE_DAY_MS) {
    userProfile.set(JSON.parse(cachedProfile));
    return;
  }

  // Если данных нет или они устарели — запрашиваем бэкенд
  try {
    const data = await getMe();

    // Обновляем стор, кеш и метку времени
    userProfile.set(data);
    localStorage.setItem('user_profile', JSON.stringify(data));
    localStorage.setItem('profile_last_update', now.toString());
  } catch (error) {
    console.error('Ошибка загрузки профиля:', error);
    // Если сервер упал, пробуем показать хоть какие-то старые данные
    if (cachedProfile) userProfile.set(JSON.parse(cachedProfile));
  }
};
