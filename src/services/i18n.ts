import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { asyncStorageAdapter } from './storage';

export type Lang = 'en' | 'hi' | 'mr';

export const LANGUAGES: { code: Lang; native: string; sub: string }[] = [
  { code: 'en', native: 'English', sub: 'Default' },
  { code: 'hi', native: 'हिन्दी', sub: 'Hindi' },
  { code: 'mr', native: 'मराठी', sub: 'Marathi' },
];

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const useLang = create<LangState>()(
  persist(
    (set) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'veloria.lang',
      storage: createJSONStorage(() => asyncStorageAdapter),
    },
  ),
);

type Dict = Record<string, string>;

const HI: Dict = {
  Home: 'होम',
  Bookings: 'बुकिंग',
  Queue: 'क्यू',
  Calendar: 'कैलेंडर',
  Inbox: 'इनबॉक्स',
  More: 'और',
  Discover: 'खोजें',
  Shop: 'शॉप',
  Profile: 'प्रोफ़ाइल',
  'Your business, organized': 'आपका व्यवसाय, व्यवस्थित',
  'Edit profile': 'प्रोफ़ाइल संपादित करें',
  Verified: 'सत्यापित',
  'New requests': 'नए अनुरोध',
  'In queue': 'क्यू में',
  'Unread alerts': 'अपठित अलर्ट',
  Operations: 'संचालन',
  Studio: 'स्टूडियो',
  'Growth & sales': 'ग्रोथ और सेल्स',
  Preferences: 'प्राथमिकताएँ',
  'Requests & appointments': 'अनुरोध और अपॉइंटमेंट',
  'Live queue': 'लाइव क्यू',
  'WhatsApp inbox': 'WhatsApp इनबॉक्स',
  'Staff & team': 'स्टाफ और टीम',
  Portfolio: 'पोर्टफ़ोलियो',
  Customers: 'ग्राहक',
  Consultations: 'परामर्श',
  Packages: 'पैकेज',
  'Group visits': 'ग्रुप विज़िट',
  'Loyalty program': 'लॉयल्टी प्रोग्राम',
  Memberships: 'मेंबरशिप',
  Storefront: 'स्टोरफ़्रंट',
  'Invite an artist': 'आर्टिस्ट को आमंत्रित करें',
  Earnings: 'कमाई',
  Notifications: 'सूचनाएँ',
  'Reminder settings': 'रिमाइंडर सेटिंग',
  'Service area': 'सर्विस एरिया',
  'Working hours': 'कार्य समय',
  'Business profile': 'बिज़नेस प्रोफ़ाइल',
  Language: 'भाषा',
  Appearance: 'रूप-रंग',
  'Log out': 'लॉग आउट',
  'Delete account': 'अकाउंट हटाएँ',
  'Log out?': 'लॉग आउट करें?',
  'Stay logged in': 'लॉग इन रहें',
  Default: 'डिफ़ॉल्ट',
};

const MR: Dict = {
  Home: 'होम',
  Bookings: 'बुकिंग',
  Queue: 'परीत',
  Calendar: 'कॅलेंडर',
  Inbox: 'इनबॉक्स',
  More: 'अधिक',
  Discover: 'शोधा',
  Shop: 'शॉप',
  Profile: 'प्रोफाइल',
  'Your business, organized': 'तुमचा व्यवसाय, व्यवस्थित',
  'Edit profile': 'प्रोफाइल संपादित करा',
  Verified: 'पडताळले',
  'New requests': 'नवीन विनंत्या',
  'In queue': 'परीतेत',
  'Unread alerts': 'न वाचलेले सूचना',
  Operations: 'कामकाज',
  Studio: 'स्टुडिओ',
  'Growth & sales': 'वाढ आणि विक्री',
  Preferences: 'प्राधान्ये',
  'Requests & appointments': 'विनंत्या आणि भेटी',
  'Live queue': 'लाइव्ह परीत',
  'WhatsApp inbox': 'WhatsApp इनबॉक्स',
  'Staff & team': 'कर्मचारी आणि टीम',
  Portfolio: 'पोर्टफोलिओ',
  Customers: 'ग्राहक',
  Consultations: 'सल्लामसलत',
  Packages: 'पॅकेजेस',
  'Group visits': 'ग्रुप भेटी',
  'Loyalty program': 'लॉयल्टी प्रोग्राम',
  Memberships: 'सदस्यता',
  Storefront: 'स्टोरफ्रंट',
  'Invite an artist': 'कलाकाराला आमंत्रित करा',
  Earnings: 'कमाई',
  Notifications: 'सूचना',
  'Reminder settings': 'रिमाइंडर सेटिंग्ज',
  'Service area': 'सर्व्हिस क्षेत्र',
  'Working hours': 'कामाची वेळ',
  'Business profile': 'बिझनेस प्रोफाइल',
  Language: 'भाषा',
  Appearance: 'रूप',
  'Log out': 'लॉग आउट',
  'Delete account': 'खाते काढा',
  'Log out?': 'लॉग आउट करायचे?',
  'Stay logged in': 'लॉग इन रहा',
  Default: 'डीफॉल्ट',
};

const DICTS: Record<Exclude<Lang, 'en'>, Dict> = { hi: HI, mr: MR };

export function tFor(lang: Lang) {
  if (lang === 'en') return (s: string) => s;
  const dict = DICTS[lang];
  return (s: string) => dict[s] ?? s;
}

export function useT() {
  const lang = useLang((s) => s.lang);
  return tFor(lang);
}
