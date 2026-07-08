import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as SecureStore from 'expo-secure-store';

export const text = {
  ru: {
    translation: {
      settings: "Настройки",
      lng: "Язык",
      about_profile: "О профиле",
      liked: "Лайки",
      saved: "Сохраненные",
      notificationsng: "Уведомления",
      blocks: "Блокировки",
      privacy: "Приватность",
      delete_account: "Удалить аккаунт",
      log_out: "Выйти",
      name: "Имя",
      joined: "Присоединился",
      based_in: "Находится в",
      no_liked_yet: "Пока нет лайков",
      no_saved_yet: "Пока нет сохраненных",
      no_block_yet: "Пока нет блокировок",
      like: "Лайки",
      repost: "Репосты",
      share: "Поделиться",
      replies: "Ответы",
      message: "Сообщения",
      newFollower: "Новый подписчик",
      newFollowRequest: "Новый запрос на подписку",
      push: "Пуш уведомления",
      public: "Публичный",
      private: "Приватный",
    }
  },
  en: {
    translation: {
      settings: "Settings",
      lng: "Language",
      about_profile: "About profile",
      liked: "Liked",
      saved: "Saved",
      notificationsng: "Notifications",
      blocks: "Block",
      privacy: "Privacy",
      delete_account: "Delete account",
      log_out: "Log out",
      name: "Name",
      joined: "Joined",
      based_in: "Based in",
      no_liked_yet: "No liked yet",
      no_saved_yet: "No saved yet",
      no_block_yet: "No block users yet",
      like: "Likes",
      repost: "Reposts",
      share: "Shares",
      replies: "Replies",
      message: "Message",
      newFollower: "New follower",
      newFollowRequest: "New follow request",
      push: "Push notifications",
      public: "Public",
      private: "Private",
    }
  }
};

const LANGUAGE_KEY = 'user_language';

const initI18n = async () => {
  let savedLanguage = await SecureStore.getItemAsync(LANGUAGE_KEY);
  if (!savedLanguage) {
    savedLanguage = 'ru';
    await SecureStore.setItemAsync(LANGUAGE_KEY, 'ru');
  }
  await i18n
    .use(initReactI18next)
    .init({
      resources: text,
      lng: savedLanguage,
      fallbackLng: 'ru',
      interpolation: {
        escapeValue: false,
      }
    });
};

initI18n();
export default i18n;
