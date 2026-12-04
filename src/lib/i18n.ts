export type AppLanguage = "en" | "kn" | "hi" | "ta" | "te" | "ml";

export type TranslationKey =
  | "home"
  | "explore"
  | "favorites"
  | "addBusiness"
  | "login"
  | "signup"
  | "dashboard"
  | "logout"
  | "aboutUs"
  | "categories"
  | "search"
  | "popularCategories"
  | "trendingSearches"
  | "admin"
  | "leads"
  | "businesses"
  | "aboutHeroTitle"
  | "aboutHeroSubtitle"
  | "ourMission"
  | "whatAllmarkDoes"
  | "whyChooseAllmark";

export const defaultLanguage: AppLanguage = "en";

export const languageOptions: Array<{
  value: AppLanguage;
  label: string;
}> = [
  { value: "en", label: "English" },
  { value: "kn", label: "ಕನ್ನಡ" },
  { value: "hi", label: "हिन्दी" },
  { value: "ta", label: "தமிழ்" },
  { value: "te", label: "తెలుగు" },
  { value: "ml", label: "മലയാളം" },
];

const translations: Record<AppLanguage, Record<TranslationKey, string>> = {
  en: {
    home: "Home",
    explore: "Explore",
    favorites: "Favorites",
    addBusiness: "Add Business",
    login: "Login",
    signup: "Signup",
    dashboard: "Dashboard",
    logout: "Logout",
    aboutUs: "About Us",
    categories: "Categories",
    search: "Search",
    popularCategories: "Popular Categories",
    trendingSearches: "Trending Searches",
    admin: "Admin",
    leads: "Leads",
    businesses: "Businesses",
    aboutHeroTitle: "About Allmark",
    aboutHeroSubtitle:
      "Allmark helps people discover trusted local businesses, services, professionals, and city-based solutions faster.",
    ourMission: "Our Mission",
    whatAllmarkDoes: "What Allmark Does",
    whyChooseAllmark: "Why Choose Allmark",
  },
  kn: {
    home: "ಮುಖಪುಟ",
    explore: "ಅನ್ವೇಷಿಸಿ",
    favorites: "ಮೆಚ್ಚಿನವು",
    addBusiness: "ವ್ಯವಹಾರ ಸೇರಿಸಿ",
    login: "ಲಾಗಿನ್",
    signup: "ಸೈನ್ ಅಪ್",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    logout: "ಲಾಗ್ ಔಟ್",
    aboutUs: "ನಮ್ಮ ಬಗ್ಗೆ",
    categories: "ವರ್ಗಗಳು",
    search: "ಹುಡುಕಿ",
    popularCategories: "ಜನಪ್ರಿಯ ವರ್ಗಗಳು",
    trendingSearches: "ಪ್ರಚಲಿತ ಹುಡುಕಾಟಗಳು",
    admin: "ನಿರ್ವಹಣೆ",
    leads: "ಲೀಡ್ಸ್",
    businesses: "ವ್ಯವಹಾರಗಳು",
    aboutHeroTitle: "ಆಲ್‌ಮಾರ್ಕ್ ಬಗ್ಗೆ",
    aboutHeroSubtitle:
      "ಆಲ್‌ಮಾರ್ಕ್ ವಿಶ್ವಾಸಾರ್ಹ ಸ್ಥಳೀಯ ವ್ಯವಹಾರಗಳು, ಸೇವೆಗಳು, ವೃತ್ತಿಪರರು ಮತ್ತು ನಗರಾಧಾರಿತ ಪರಿಹಾರಗಳನ್ನು ವೇಗವಾಗಿ ಹುಡುಕಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
    ourMission: "ನಮ್ಮ ಧ್ಯೇಯ",
    whatAllmarkDoes: "ಆಲ್‌ಮಾರ್ಕ್ ಏನು ಮಾಡುತ್ತದೆ",
    whyChooseAllmark: "ಏಕೆ ಆಲ್‌ಮಾರ್ಕ್ ಆಯ್ಕೆ ಮಾಡಬೇಕು",
  },
  hi: {
    home: "होम",
    explore: "खोजें",
    favorites: "पसंदीदा",
    addBusiness: "बिज़नेस जोड़ें",
    login: "लॉगिन",
    signup: "साइन अप",
    dashboard: "डैशबोर्ड",
    logout: "लॉग आउट",
    aboutUs: "हमारे बारे में",
    categories: "श्रेणियाँ",
    search: "सर्च",
    popularCategories: "लोकप्रिय श्रेणियाँ",
    trendingSearches: "ट्रेंडिंग सर्च",
    admin: "एडमिन",
    leads: "लीड्स",
    businesses: "बिज़नेस",
    aboutHeroTitle: "ऑलमार्क के बारे में",
    aboutHeroSubtitle:
      "ऑलमार्क लोगों को भरोसेमंद स्थानीय बिज़नेस, सेवाएँ, प्रोफेशनल्स और शहर-आधारित समाधान जल्दी खोजने में मदद करता है।",
    ourMission: "हमारा मिशन",
    whatAllmarkDoes: "ऑलमार्क क्या करता है",
    whyChooseAllmark: "ऑलमार्क क्यों चुनें",
  },
  ta: {
    home: "முகப்பு",
    explore: "ஆராய்",
    favorites: "பிடித்தவை",
    addBusiness: "வணிகத்தை சேர்க்கவும்",
    login: "உள்நுழை",
    signup: "பதிவு செய்யவும்",
    dashboard: "டாஷ்போர்டு",
    logout: "வெளியேறு",
    aboutUs: "எங்களை பற்றி",
    categories: "வகைகள்",
    search: "தேடல்",
    popularCategories: "பிரபல வகைகள்",
    trendingSearches: "பிரபல தேடல்கள்",
    admin: "அட்மின்",
    leads: "லீட்ஸ்",
    businesses: "வணிகங்கள்",
    aboutHeroTitle: "ஆல்மார்க் பற்றி",
    aboutHeroSubtitle:
      "ஆல்மார்க் நம்பகமான உள்ளூர் வணிகங்கள், சேவைகள், நிபுணர்கள் மற்றும் நகர அடிப்படையிலான தீர்வுகளை விரைவாக கண்டுபிடிக்க உதவுகிறது.",
    ourMission: "எங்கள் பணி",
    whatAllmarkDoes: "ஆல்மார்க் என்ன செய்கிறது",
    whyChooseAllmark: "ஏன் ஆல்மார்க்",
  },
  te: {
    home: "హోమ్",
    explore: "అన్వేషించండి",
    favorites: "ఇష్టమైనవి",
    addBusiness: "బిజినెస్ జోడించండి",
    login: "లాగిన్",
    signup: "సైన్ అప్",
    dashboard: "డ్యాష్‌బోర్డ్",
    logout: "లాగ్ అవుట్",
    aboutUs: "మా గురించి",
    categories: "వర్గాలు",
    search: "శోధన",
    popularCategories: "ప్రసిద్ధ వర్గాలు",
    trendingSearches: "ట్రెండింగ్ శోధనలు",
    admin: "అడ్మిన్",
    leads: "లీడ్స్",
    businesses: "వ్యాపారాలు",
    aboutHeroTitle: "ఆల్‌మార్క్ గురించి",
    aboutHeroSubtitle:
      "ఆల్‌మార్క్ విశ్వసనీయ స్థానిక వ్యాపారాలు, సేవలు, నిపుణులు మరియు నగర ఆధారిత పరిష్కారాలను వేగంగా కనుగొనడంలో సహాయపడుతుంది.",
    ourMission: "మా లక్ష్యం",
    whatAllmarkDoes: "ఆల్‌మార్క్ ఏమి చేస్తుంది",
    whyChooseAllmark: "ఎందుకు ఆల్‌మార్క్",
  },
  ml: {
    home: "ഹോം",
    explore: "തിരയുക",
    favorites: "ഇഷ്ടങ്ങൾ",
    addBusiness: "ബിസിനസ് ചേർക്കുക",
    login: "ലോഗിൻ",
    signup: "സൈൻ അപ്പ്",
    dashboard: "ഡാഷ്ബോർഡ്",
    logout: "ലോഗ് ഔട്ട്",
    aboutUs: "ഞങ്ങളെ കുറിച്ച്",
    categories: "വിഭാഗങ്ങൾ",
    search: "തിരയൽ",
    popularCategories: "ജനപ്രിയ വിഭാഗങ്ങൾ",
    trendingSearches: "ട്രെൻഡിംഗ് തിരച്ചിലുകൾ",
    admin: "അഡ്മിൻ",
    leads: "ലീഡുകൾ",
    businesses: "ബിസിനസ്സുകൾ",
    aboutHeroTitle: "ഓൾമാർക്കിനെ കുറിച്ച്",
    aboutHeroSubtitle:
      "ഓൾമാർക്ക് വിശ്വസനീയമായ പ്രാദേശിക ബിസിനസ്സുകൾ, സേവനങ്ങൾ, പ്രൊഫഷണലുകൾ, നഗര കേന്ദ്രീകൃത പരിഹാരങ്ങൾ എന്നിവ വേഗത്തിൽ കണ്ടെത്താൻ സഹായിക്കുന്നു.",
    ourMission: "ഞങ്ങളുടെ ദൗത്യം",
    whatAllmarkDoes: "ഓൾമാർക്ക് എന്ത് ചെയ്യുന്നു",
    whyChooseAllmark: "എന്തിന് ഓൾമാർക്ക്",
  },
};

export function translate(language: AppLanguage, key: TranslationKey) {
  return translations[language]?.[key] ?? translations[defaultLanguage][key] ?? key;
}
