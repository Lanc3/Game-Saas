import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

void i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: {
      translation: {
        adminDashboard: 'Admin Dashboard',
        createCampaign: 'Create Campaign',
        joinLobby: 'Join Lobby',
        ready: 'Ready',
      },
    },
  },
})

export default i18n
