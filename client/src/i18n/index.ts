import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export const LANG_STORAGE_KEY = 'mitti_mart_lang';

export type SupportedLangCode = 'en' | 'hi' | 'mr' | 'gu' | 'ta' | 'te';

export interface LanguageOption {
  code: SupportedLangCode;
  nativeName: string;
  englishName: string;
  scriptChar: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', scriptChar: 'Aa' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', scriptChar: 'अ' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', scriptChar: 'म' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', scriptChar: 'ગુ' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', scriptChar: 'த' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', scriptChar: 'తె' },
];

const resources = {
  en: {
    translation: {
      brandTagline: 'Mitti Se Bazaar Tak, Hunar Ki Pehchaan!',
      nav: {
        home: 'Home',
        explore: 'Explore',
        cart: 'Cart',
        orders: 'Orders',
        profile: 'Profile',
        about: 'About',
        seller: 'Seller Hub',
        admin: 'Admin',
        login: 'Login',
        logout: 'Logout',
      },
      hero: {
        badge: 'Local Roots • Digital Routes',
        title: 'Shop Direct From Local Artisans & Nearby Shops',
        subtitle:
          'Discover authentic pottery, handloom, organic farm produce, and neighborhood craftspeople around you—zero middlemen, 100% local trust.',
        exploreBtn: 'Explore Nearby',
        sellBtn: 'Become a Seller',
      },
      common: {
        searchPlaceholder: 'Search pottery, handloom, shops, or city...',
        nearbyShops: 'Nearby Shops',
        featuredProducts: 'Local Products',
        categories: 'Browse Categories',
        kmAway: 'km away',
        addToCart: 'Add to Cart',
        viewShop: 'View Shop',
        verified: 'Verified',
        pickup: 'Pickup',
        delivery: 'Delivery',
        loading: 'Loading...',
        saveChanges: 'Save Changes',
      },
      profile: {
        title: 'My Profile',
        subtitle: 'Manage your account details, delivery address, and app language.',
        languageTitle: 'App Language',
        languageSubtitle: 'Choose your preferred language for MITTI MART',
        languageSaved: 'Language updated successfully!',
        accountDetails: 'Account Details',
        myOrders: 'My Orders',
        sellerDashboard: 'Open Seller Dashboard',
        adminDashboard: 'Open Admin Panel',
      },
    },
  },
  hi: {
    translation: {
      brandTagline: 'मिट्टी से बाज़ार तक, हुनर की पहचान!',
      nav: {
        home: 'होम',
        explore: 'खोजें',
        cart: 'कार्ट',
        orders: 'ऑर्डर',
        profile: 'प्रोफ़ाइल',
        about: 'हमारे बारे में',
        seller: 'सेलर हब',
        admin: 'एडमिन',
        login: 'लॉगिन',
        logout: 'लॉगआउट',
      },
      hero: {
        badge: 'स्थानीय जड़ें • डिजिटल उड़ान',
        title: 'सीधे स्थानीय कारीगरों और नज़दीकी दुकानों से खरीदें',
        subtitle:
          'अपने आस-पास के असली मिट्टी के बर्तन, हैंडलूम, जैविक उत्पाद और हस्तशिल्प खोजें—बिना बिचौलियों के, सीधा भरोसा।',
        exploreBtn: 'नज़दीकी दुकानें देखें',
        sellBtn: 'सेलर बनें',
      },
      common: {
        searchPlaceholder: 'मिट्टी के बर्तन, हैंडलूम, दुकान या शहर खोजें...',
        nearbyShops: 'नज़दीकी दुकानें',
        featuredProducts: 'स्थानीय उत्पाद',
        categories: 'श्रेणियाँ देखें',
        kmAway: 'किमी दूर',
        addToCart: 'कार्ट में जोड़ें',
        viewShop: 'दुकान देखें',
        verified: 'सत्यापित',
        pickup: 'पिकअप',
        delivery: 'डिलीवरी',
        loading: 'लोड हो रहा है...',
        saveChanges: 'बदलाव सेव करें',
      },
      profile: {
        title: 'मेरी प्रोफ़ाइल',
        subtitle: 'अपना अकाउंट, पता और ऐप की भाषा यहाँ से बदलें।',
        languageTitle: 'ऐप की भाषा चुनें',
        languageSubtitle: 'MITTI MART के लिए अपनी पसंदीदा भाषा चुनें',
        languageSaved: 'भाषा सफलतापूर्वक बदल गई!',
        accountDetails: 'अकाउंट जानकारी',
        myOrders: 'मेरे ऑर्डर',
        sellerDashboard: 'सेलर डैशबोर्ड खोलें',
        adminDashboard: 'एडमिन पैनल खोलें',
      },
    },
  },
  mr: {
    translation: {
      brandTagline: 'मातीपासून बाजारापर्यंत, कौशल्याची ओळख!',
      nav: {
        home: 'होम',
        explore: 'शोधा',
        cart: 'कार्ट',
        orders: 'ऑर्डर्स',
        profile: 'प्रोफाइल',
        about: 'आमच्याबद्दल',
        seller: 'विक्रेता केंद्र',
        admin: 'अॅडमिन',
        login: 'लॉगिन',
        logout: 'लॉगआउट',
      },
      hero: {
        badge: 'स्थानिक मुळे • डिजिटल वाटा',
        title: 'थेट स्थानिक कारागीर आणि जवळच्या दुकानांतून खरेदी करा',
        subtitle:
          'तुमच्या परिसरातील मातीची भांडी, हातमाग, सेंद्रिय शेतमाल आणि हस्तकला शोधा—मध्यस्थांशिवाय थेट विश्वास.',
        exploreBtn: 'जवळची दुकाने पहा',
        sellBtn: 'विक्रेता व्हा',
      },
      common: {
        searchPlaceholder: 'मातीची भांडी, हातमाग, दुकान किंवा शहर शोधा...',
        nearbyShops: 'जवळची दुकाने',
        featuredProducts: 'स्थानिक उत्पादने',
        categories: 'श्रेण्या पहा',
        kmAway: 'किमी दूर',
        addToCart: 'कार्टमध्ये टाका',
        viewShop: 'दुकान पहा',
        verified: 'सत्यापित',
        pickup: 'पिकअप',
        delivery: 'डिलिव्हरी',
        loading: 'लोड होत आहे...',
        saveChanges: 'बदल सेव्ह करा',
      },
      profile: {
        title: 'माझे प्रोफाइल',
        subtitle: 'तुमची माहिती, पत्ता आणि अॅपची भाषा येथून बदला.',
        languageTitle: 'अॅपची भाषा निवडा',
        languageSubtitle: 'MITTI MART साठी तुमची आवडती भाषा निवडा',
        languageSaved: 'भाषा यशस्वीरित्या बदलली!',
        accountDetails: 'खाते तपशील',
        myOrders: 'माझ्या ऑर्डर्स',
        sellerDashboard: 'विक्रेता डॅशबोर्ड उघडा',
        adminDashboard: 'अॅडमिन पॅनेल उघडा',
      },
    },
  },
  gu: {
    translation: {
      brandTagline: 'માટીથી બજાર સુધી, હુનરની ઓળખ!',
      nav: {
        home: 'હોમ',
        explore: 'શોધો',
        cart: 'કાર્ટ',
        orders: 'ઓર્ડર્સ',
        profile: 'પ્રોફાઇલ',
        about: 'અમારા વિશે',
        seller: 'સેલર હબ',
        admin: 'એડમિન',
        login: 'લૉગિન',
        logout: 'લૉગઆઉટ',
      },
      hero: {
        badge: 'સ્થાનિક મૂળ • ડિજિટલ માર્ગ',
        title: 'સીધા સ્થાનિક કારીગરો અને નજીકની દુકાનોમાંથી ખરીદો',
        subtitle:
          'તમારી આસપાસના અસલ માટીના વાસણો, હેન્ડલૂમ, ઓર્ગેનિક ઉત્પાદનો અને હસ્તકલા શોધો—કોઈ વચેટિયા વગર.',
        exploreBtn: 'નજીકની દુકાનો જુઓ',
        sellBtn: 'વેચનાર બનો',
      },
      common: {
        searchPlaceholder: 'માટીના વાસણો, હેન્ડલૂમ, દુકાન અથવા શહેર શોધો...',
        nearbyShops: 'નજીકની દુકાનો',
        featuredProducts: 'સ્થાનિક ઉત્પાદનો',
        categories: 'કેટેગરી જુઓ',
        kmAway: 'કિમી દૂર',
        addToCart: 'કાર્ટમાં ઉમેરો',
        viewShop: 'દુકાન જુઓ',
        verified: 'વેરિફાઇડ',
        pickup: 'પિકઅપ',
        delivery: 'ડિલિવરી',
        loading: 'લોડ થઈ રહ્યું છે...',
        saveChanges: 'ફેરફારો સેવ કરો',
      },
      profile: {
        title: 'મારી પ્રોફાઇલ',
        subtitle: 'તમારી ખાતાની વિગતો, સરનામું અને એપની ભાષા મેનેજ કરો.',
        languageTitle: 'એપની ભાષા પસંદ કરો',
        languageSubtitle: 'MITTI MART માટે તમારી પસંદગીની ભાષા પસંદ કરો',
        languageSaved: 'ભાષા સફળતાપૂર્વક બદલાઈ!',
        accountDetails: 'ખાતાની વિગતો',
        myOrders: 'મારા ઓર્ડર્સ',
        sellerDashboard: 'સેલર ડેશબોર્ડ ખોલો',
        adminDashboard: 'એડમિન પેનલ ખોલો',
      },
    },
  },
  ta: {
    translation: {
      brandTagline: 'மண்ணிலிருந்து சந்தை வரை, திறமையின் அடையாளம்!',
      nav: {
        home: 'முகப்பு',
        explore: 'ஆராய்க',
        cart: 'கூடை',
        orders: 'ஆர்டர்கள்',
        profile: 'சுயவிவரம்',
        about: 'எங்களை பற்றி',
        seller: 'விற்பனையாளர்',
        admin: 'நிர்வாகம்',
        login: 'உள்நுழைக',
        logout: 'வெளியேறு',
      },
      hero: {
        badge: 'உள்ளூர் வேர்கள் • டிஜிட்டல் பாதைகள்',
        title: 'உள்ளூர் கைவினைஞர்கள் மற்றும் அருகிலுள்ள கடைகளில் நேரடியாக வாங்குங்கள்',
        subtitle:
          'மண்பாண்டங்கள், கைத்தறி, இயற்கை விளைபொருட்கள் மற்றும் உள்ளூர் கைவினைப் பொருட்களை இடைத்தரகர்கள் இன்றி பெறுங்கள்.',
        exploreBtn: 'அருகிலுள்ள கடைகள்',
        sellBtn: 'விற்பனையாளராக இணையுங்கள்',
      },
      common: {
        searchPlaceholder: 'மண்பாண்டம், கைத்தறி, கடை அல்லது நகரம் தேடுங்கள்...',
        nearbyShops: 'அருகிலுள்ள கடைகள்',
        featuredProducts: 'உள்ளூர் தயாரிப்புகள்',
        categories: 'வகைகள்',
        kmAway: 'கி.மீ தொலைவில்',
        addToCart: 'கூடையில் சேர்',
        viewShop: 'கடையை பார்',
        verified: 'சரிபார்க்கப்பட்டது',
        pickup: 'நேரடி எடுப்பு',
        delivery: 'விநியோகம்',
        loading: 'ஏற்றுகிறது...',
        saveChanges: 'மாற்றங்களை சேமி',
      },
      profile: {
        title: 'என் சுயவிவரம்',
        subtitle: 'உங்கள் கணக்கு விவரங்கள், முகவரி மற்றும் பயன்பாட்டு மொழியை நிர்வகிக்கவும்.',
        languageTitle: 'பயன்பாட்டு மொழி',
        languageSubtitle: 'MITTI MART-க்கு உங்கள் விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்',
        languageSaved: 'மொழி வெற்றிகரமாக மாற்றப்பட்டது!',
        accountDetails: 'கணக்கு விவரங்கள்',
        myOrders: 'என் ஆர்டர்கள்',
        sellerDashboard: 'விற்பனையாளர் பக்கம்',
        adminDashboard: 'நிர்வாக பக்கம்',
      },
    },
  },
  te: {
    translation: {
      brandTagline: 'మట్టి నుండి బజార్ వరకు, నైపుణ్యానికి గుర్తింపు!',
      nav: {
        home: 'హోమ్',
        explore: 'అన్వేషించండి',
        cart: 'కార్ట్',
        orders: 'ఆర్డర్లు',
        profile: 'ప్రొఫైల్',
        about: 'మా గురించి',
        seller: 'సెల్లర్ హబ్',
        admin: 'అడ్మిన్',
        login: 'లాగిన్',
        logout: 'లాగౌట్',
      },
      hero: {
        badge: 'స్థానిక మూలాలు • డిజిటల్ దారులు',
        title: 'స్థానిక కళాకారులు మరియు సమీప దుకాణాల నుండి నేరుగా కొనండి',
        subtitle:
          'మట్టి పాత్రలు, చేనేత, సేంద్రీయ ఉత్పత్తులు మరియు స్థానిక హస్తకళలను మధ్యవర్తులు లేకుండా నేరుగా పొందండి.',
        exploreBtn: 'సమీప దుకాణాలు చూడండి',
        sellBtn: 'విక్రేతగా చేరండి',
      },
      common: {
        searchPlaceholder: 'మట్టి పాత్రలు, చేనేత, దుకాణం లేదా నగరం వెతకండి...',
        nearbyShops: 'సమీప దుకాణాలు',
        featuredProducts: 'స్థానిక ఉత్పత్తులు',
        categories: 'వర్గాలు',
        kmAway: 'కి.మీ దూరంలో',
        addToCart: 'కార్ట్‌లో వేయండి',
        viewShop: 'దుకాణం చూడండి',
        verified: 'ధృవీకరించబడింది',
        pickup: 'పికప్',
        delivery: 'డెలివరీ',
        loading: 'లోడ్ అవుతోంది...',
        saveChanges: 'మార్పులను సేవ్ చేయండి',
      },
      profile: {
        title: 'నా ప్రొఫైల్',
        subtitle: 'మీ ఖాతా వివరాలు, చిరునామా మరియు యాప్ భాషను ఇక్కడ మార్చుకోండి.',
        languageTitle: 'యాప్ భాషను ఎంచుకోండి',
        languageSubtitle: 'MITTI MART కోసం మీకు నచ్చిన భాషను ఎంచుకోండి',
        languageSaved: 'భాష విజయవంతంగా మార్చబడింది!',
        accountDetails: 'ఖాతా వివరాలు',
        myOrders: 'నా ఆర్డర్లు',
        sellerDashboard: 'సెల్లర్ డ్యాష్‌బోర్డ్',
        adminDashboard: 'అడ్మిన్ ప్యానెల్',
      },
    },
  },
};

const getInitialLanguage = (): SupportedLangCode => {
  const saved = localStorage.getItem(LANG_STORAGE_KEY) as SupportedLangCode | null;
  if (saved && SUPPORTED_LANGUAGES.some((lang) => lang.code === saved)) {
    return saved;
  }
  return 'en';
};

void i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function changeAppLanguage(lang: SupportedLangCode): void {
  localStorage.setItem(LANG_STORAGE_KEY, lang);
  void i18n.changeLanguage(lang);
}

export default i18n;