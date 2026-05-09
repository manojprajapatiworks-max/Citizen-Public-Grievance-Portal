import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "app_name": "Citizen Public Grievance Portal",
      "home": "Home",
      "register": "Register Complaint",
      "track": "Track Complaint",
      "dashboard": "Dashboard",
      "about": "About",
      "contact": "Contact",
      "login_admin": "Admin Login",
      "submit": "Submit",
      "cancel": "Cancel",
      "hero_title": "Your Voice, Our Priority",
      "hero_subtitle": "Efficient, Transparent, and Swift Resolution of Public Grievances",
      "emergency_toggle": "Emergency Case",
      "anonymous_toggle": "Anonymous Complaint",
      "contact_details": "Contact Details",
      "grievance_details": "Grievance Details"
    }
  },
  hi: {
    translation: {
      "app_name": "जन शिकायत पोर्टल",
      "home": "मुख्य पृष्ठ",
      "register": "शिकायत दर्ज करें",
      "track": "शिकायत ट्रैक करें",
      "dashboard": "डैशबोर्ड",
      "about": "हमारे बारे में",
      "contact": "संपर्क करें",
      "login_admin": "व्यवस्थापक लॉगिन",
      "hero_title": "आपकी आवाज, हमारी प्राथमिकता",
      "hero_subtitle": "सार्वजनिक शिकायतों का कुशल, पारदर्शी और त्वरित समाधान"
    }
  },
  // Other languages omitted for brevity in this step, will expand later
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
