import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, Home, Camera, MessageCircle, Scan, ChevronRight, Loader2, ArrowLeft, Settings, 
  Sparkles, Shirt, UserCheck, Check, Copy, Info, BarChart3, X, LogOut, Globe, User
} from 'lucide-react';
import { MOCK_PRODUCTS, ONBOARDING_STEPS } from './constants';
import { Product, ViewState, AnalysisResult, CartItem, ChatMessage, HandProfile, CheckoutDetails, Order, User as UserType, Language } from './types';
import { analyzeHandImage, chatWithSalesAI, analyzeOutfitMatch, findSimilarRing } from './services/geminiService';
import { authService } from './services/authService';
import { TRANSLATIONS, t } from './translations';
import { ProductCard } from './components/ProductCard';
import { CameraCapture } from './components/CameraCapture';

// --- Helpers ---
const formatDate = (ts: number, lang: Language) => {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
    }).format(new Date(ts));
};

// --- Sub-Components ---

const BottomNav = ({ view, setView, cartCount, lang }: { view: ViewState, setView: (v: ViewState) => void, cartCount: number, lang: Language }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-4 flex justify-between items-center z-50 pb-safe safe-area-bottom" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <button onClick={() => setView(ViewState.HOME)} className={`flex flex-col items-center p-2 ${view === ViewState.HOME ? 'text-deshret-red' : 'text-gray-400'}`}>
      <Home size={24} />
      <span className={`text-[10px] mt-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('home', lang)}</span>
    </button>
    <button onClick={() => setView(ViewState.HAND_PROFILE)} className={`flex flex-col items-center p-2 ${view === ViewState.HAND_PROFILE || view === ViewState.SCAN ? 'text-deshret-red' : 'text-gray-400'}`}>
      <UserCheck size={24} />
      <span className={`text-[10px] mt-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('profile', lang)}</span>
    </button>
    <button onClick={() => setView(ViewState.CHAT)} className={`flex flex-col items-center p-2 ${view === ViewState.CHAT ? 'text-deshret-red' : 'text-gray-400'}`}>
      <MessageCircle size={24} />
      <span className={`text-[10px] mt-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('assistant', lang)}</span>
    </button>
    <button onClick={() => setView(ViewState.CART)} className={`relative flex flex-col items-center p-2 ${view === ViewState.CART ? 'text-deshret-red' : 'text-gray-400'}`}>
      <ShoppingBag size={24} />
      {cartCount > 0 && (
        <span className="absolute top-1 right-1 w-4 h-4 bg-deshret-red text-white text-[10px] rounded-full flex items-center justify-center font-bold">
          {cartCount}
        </span>
      )}
      <span className={`text-[10px] mt-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('cart', lang)}</span>
    </button>
  </div>
);

const Onboarding = ({ onComplete, lang }: { onComplete: () => void, lang: Language }) => {
  const [step, setStep] = useState(0);
  const steps = ONBOARDING_STEPS[lang];
  
  return (
    <div className="fixed inset-0 bg-deshret-black text-white z-[60] flex flex-col items-center justify-center p-8 text-center" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="mb-8">
        <div className="w-24 h-24 rounded-full bg-deshret-red flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(192,57,43,0.5)]">
          <Scan size={48} color="white" />
        </div>
        <h1 className="text-3xl font-bold mb-2 text-deshret-light font-cairo">Deshret AI</h1>
        <p className="text-gray-400 text-sm tracking-widest uppercase">Royal Jewelry Fitting</p>
      </div>
      <div className="flex-1 flex flex-col justify-center max-w-xs mx-auto">
        <h2 className={`text-xl font-bold mb-4 ${lang === 'ar' ? 'font-cairo' : ''}`}>{steps[step].title}</h2>
        <p className={`text-gray-300 mb-8 ${lang === 'ar' ? 'font-cairo' : ''}`}>{steps[step].desc}</p>
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-deshret-red' : 'w-2 bg-gray-600'}`} />
          ))}
        </div>
      </div>
      <button onClick={() => step < steps.length - 1 ? setStep(s => s + 1) : onComplete()} className="w-full bg-deshret-light text-deshret-black font-bold py-4 rounded-xl flex items-center justify-center gap-2">
        <span className={lang === 'ar' ? 'font-cairo' : ''}>{step === steps.length - 1 ? (lang === 'ar' ? 'ابدأ الآن' : 'Get Started') : (lang === 'ar' ? 'التالي' : 'Next')}</span> <ChevronRight size={20} className={lang === 'ar' ? 'rotate-180' : ''} />
      </button>
    </div>
  );
};

const LoadingOverlay = ({ message, lang }: { message: string, lang: Language }) => (
  <div className="fixed inset-0 bg-black/80 z-[70] flex flex-col items-center justify-center text-white" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <Loader2 size={48} className="animate-spin text-deshret-red mb-4" />
    <p className={`font-medium tracking-wide animate-pulse ${lang === 'ar' ? 'font-cairo' : ''}`}>{message}</p>
  </div>
);

export default function App() {
  // Global App State
  const [view, setView] = useState<ViewState>(ViewState.ONBOARDING);
  const [lang, setLang] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Data derived from current user
  const cart = currentUser?.cart || [];
  const orders = currentUser?.orders || [];
  const handProfile = currentUser?.handProfile || null;

  // Feature Local State
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [tempAnalysis, setTempAnalysis] = useState<AnalysisResult | null>(null);
  const [matchResult, setMatchResult] = useState<{products: Product[], reasoning: string} | null>(null);
  const [showRecommendedOnly, setShowRecommendedOnly] = useState(false);

  // AR State
  const [arConfig, setArConfig] = useState({ lighting: 'normal', shadow: true, rotateY: 0, scale: 1 });

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Welcome to Deshret Jewelry. How may I help you today?' }
  ]);
  const [inputMsg, setInputMsg] = useState('');

  // Admin State
  const [isAdmin, setIsAdmin] = useState(false);

  // Forms
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [checkoutForm, setCheckoutForm] = useState<CheckoutDetails>({
    fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', paymentMethod: 'Cash', notes: '', selectedSize: 7
  });

  // Initialization
  useEffect(() => {
    const seenOnboarding = localStorage.getItem('deshret_onboarding');
    
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (seenOnboarding) setView(ViewState.HOME);
    } else if (seenOnboarding) {
      setView(ViewState.LOGIN);
    }
  }, []);
  
  // Update initial chat message on language change if needed
  useEffect(() => {
      if (messages.length === 1 && messages[0].role === 'model') {
          setMessages([{
              id: '1', 
              role: 'model', 
              text: lang === 'ar' ? 'أهلاً بك في مجوهرات دشرت. كيف يمكنني مساعدتك اليوم؟' : 'Welcome to Deshret Jewelry. How may I help you today?'
          }]);
      }
  }, [lang]);

  // --- Data Handlers ---

  const updateUserState = (updater: (u: UserType) => UserType) => {
    if (!currentUser) return;
    const updated = updater(currentUser);
    setCurrentUser(updated);
    authService.updateUser(updated);
  };

  const addToCart = (product: Product) => {
    if (!currentUser) {
        setView(ViewState.LOGIN);
        return;
    }
    updateUserState(u => {
        const existing = u.cart.find(p => p.id === product.id);
        let newCart;
        if (existing) {
            newCart = u.cart.map(p => p.id === product.id ? {...p, quantity: p.quantity + 1} : p);
        } else {
            newCart = [...u.cart, { ...product, quantity: 1, size: u.handProfile?.estimatedSizeUS || 7 }];
        }
        return { ...u, cart: newCart };
    });
  };

  const handleLogin = () => {
    if(!loginForm.email || !loginForm.password) return alert(t('requiredFields', lang));
    setIsLoading(true);
    setTimeout(() => {
        const user = authService.login(loginForm.email, loginForm.password);
        setIsLoading(false);
        if (user) {
            setCurrentUser(user);
            setView(ViewState.HOME);
            localStorage.setItem('deshret_onboarding', 'true');
        } else {
            alert(t('invalidCredentials', lang));
        }
    }, 800);
  };

  const handleRegister = () => {
    if(!registerForm.email || !registerForm.password) return alert(t('requiredFields', lang));
    setIsLoading(true);
    setTimeout(() => {
        const user = authService.register(registerForm.name, registerForm.email, registerForm.password);
        setIsLoading(false);
        if (user) {
            setCurrentUser(user);
            setView(ViewState.HOME);
            localStorage.setItem('deshret_onboarding', 'true');
        } else {
            alert(t('userExists', lang));
        }
    }, 800);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setView(ViewState.LOGIN);
  };

  // --- Core Logic ---

  const handleHandAnalysis = async (base64: string, forProfile: boolean = false) => {
    setIsLoading(true);
    try {
      const result = await analyzeHandImage(base64, lang);
      if (forProfile && currentUser) {
        const newProfile: HandProfile = {
          ...result,
          id: Date.now().toString(),
          name: currentUser.name,
          gender: 'Female', 
          handImageBase64: base64,
          createdAt: Date.now()
        };
        updateUserState(u => ({ ...u, handProfile: newProfile }));
        setView(ViewState.HAND_PROFILE);
      } else {
        setTempAnalysis(result);
        setView(ViewState.RESULTS);
      }
    } catch (e) {
      alert(t('analysisFailed', lang));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOutfitMatch = async (base64: string) => {
      setIsLoading(true);
      try {
        const result = await analyzeOutfitMatch(base64, lang);
        const suggestedTags = result.suggestedRingTags || [];
        const matches = MOCK_PRODUCTS.filter(p => p.tags.some(t => suggestedTags.includes(t)));
        setMatchResult({ products: matches.length > 0 ? matches : MOCK_PRODUCTS.slice(0, 2), reasoning: result.reasoning });
        setView(ViewState.MATCH_OUTFIT);
      } catch(e) { console.error(e); alert(t('analysisFailed', lang)); } finally { setIsLoading(false); }
  };

  const handleRingMatch = async (base64: string) => {
      setIsLoading(true);
      try {
        const result = await findSimilarRing(base64, lang);
        const product = MOCK_PRODUCTS.find(p => p.id === result.productId);
        setMatchResult({ 
            products: product ? [product] : [], 
            reasoning: `${t('aiAccuracy', lang)}: ${result.matchPercentage}%. ${result.reasoning}` 
        });
        setView(ViewState.MATCH_RING);
      } catch(e) { console.error(e); alert(t('analysisFailed', lang)); } finally { setIsLoading(false); }
  };

  const handlePlaceOrder = () => {
      if (!checkoutForm.fullName || !checkoutForm.phone || !checkoutForm.addressLine1) {
          alert(t('fillAllFields', lang));
          return;
      }
      if (!currentUser) return;

      const total = cart.reduce((a,b) => a + b.price * b.quantity, 0);
      const newOrder: Order = {
          id: `ORD-${Date.now()}`,
          details: checkoutForm,
          items: [...cart],
          totalAmount: total,
          depositAmount: total * 0.20,
          date: new Date().toISOString(),
          status: 'Pending'
      };
      
      updateUserState(u => ({
          ...u,
          orders: [...u.orders, newOrder],
          cart: []
      }));

      setView(ViewState.ORDER_SUCCESS);
  };

  const filteredProducts = useMemo(() => {
    if (!showRecommendedOnly || !handProfile) return MOCK_PRODUCTS;
    const shape = handProfile.fingerShape.toLowerCase();
    // Map localized shapes back to english tags if needed, or rely on English ENUM from API
    // The API returns ENUM in English, so this comparison is safe.
    return MOCK_PRODUCTS.filter(p => {
        if (shape === 'slender' && p.tags.includes('thick')) return false;
        if (shape === 'thick' && p.tags.includes('slender')) return false;
        return true;
    });
  }, [showRecommendedOnly, handProfile]);

  // --- Render Functions ---

  const renderAuth = (isLogin: boolean) => (
    <div className="min-h-screen bg-white p-8 flex flex-col justify-center" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="mb-8 text-center">
            <div className="w-20 h-20 rounded-full bg-deshret-red flex items-center justify-center mx-auto mb-4 text-white font-bold text-3xl shadow-lg">D</div>
            <h1 className={`text-3xl font-bold text-deshret-black ${lang === 'ar' ? 'font-cairo' : ''}`}>
                {isLogin ? t('loginTitle', lang) : t('registerTitle', lang)}
            </h1>
        </div>

        <div className="space-y-4">
            {!isLogin && (
                <div>
                    <label className={`block text-sm font-bold text-gray-700 mb-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('fullName', lang)}</label>
                    <input type="text" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200" value={registerForm.name} onChange={e => setRegisterForm({...registerForm, name: e.target.value})} />
                </div>
            )}
            <div>
                <label className={`block text-sm font-bold text-gray-700 mb-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('email', lang)}</label>
                <input type="email" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200" 
                    value={isLogin ? loginForm.email : registerForm.email} 
                    onChange={e => isLogin ? setLoginForm({...loginForm, email: e.target.value}) : setRegisterForm({...registerForm, email: e.target.value})} 
                />
            </div>
            <div>
                <label className={`block text-sm font-bold text-gray-700 mb-1 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('password', lang)}</label>
                <input type="password" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
                    value={isLogin ? loginForm.password : registerForm.password} 
                    onChange={e => isLogin ? setLoginForm({...loginForm, password: e.target.value}) : setRegisterForm({...registerForm, password: e.target.value})}
                />
            </div>

            <button onClick={isLogin ? handleLogin : handleRegister} className={`w-full bg-deshret-black text-white py-4 rounded-xl font-bold text-lg shadow-lg mt-4 ${lang === 'ar' ? 'font-cairo' : ''}`}>
                {isLogin ? t('loginBtn', lang) : t('registerBtn', lang)}
            </button>

            <div className="text-center mt-4 space-y-2">
                 <button onClick={() => setView(isLogin ? ViewState.REGISTER : ViewState.LOGIN)} className={`text-deshret-red font-medium text-sm ${lang === 'ar' ? 'font-cairo' : ''}`}>
                     {isLogin ? t('noAccount', lang) : t('hasAccount', lang)}
                 </button>
                 <div className="block">
                    <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="text-gray-400 text-xs flex items-center justify-center gap-1 mx-auto">
                        <Globe size={12}/> {lang === 'en' ? 'العربية' : 'English'}
                    </button>
                 </div>
            </div>
        </div>
    </div>
  );

  const renderHome = () => (
    <div className="pb-24 pt-16 px-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-10 px-4 py-4 flex justify-between items-center border-b border-gray-100">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-deshret-red rounded-lg flex items-center justify-center text-white font-bold shadow-md">D</div>
            <span className="font-bold text-xl tracking-tight">DESHRET</span>
        </div>
        <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className={`w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-xs text-gray-600 ${lang === 'ar' ? 'font-cairo' : ''}`}>
                {lang === 'en' ? 'AR' : 'EN'}
            </button>
            <button onClick={() => setIsAdmin(!isAdmin)} className={`p-2 rounded-full ${isAdmin ? 'bg-deshret-light text-deshret-red' : 'text-gray-400'}`}>
                <Settings size={20} />
            </button>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide mb-4 pt-2">
        <button onClick={() => setView(ViewState.SCAN)} className="flex-shrink-0 flex items-center gap-2 bg-deshret-black text-white px-4 py-3 rounded-xl shadow-md">
             <Scan size={18} /> <span className={lang === 'ar' ? 'font-cairo' : ''}>{t('scanHand', lang)}</span>
        </button>
        <button onClick={() => setView(ViewState.MATCH_OUTFIT)} className="flex-shrink-0 flex items-center gap-2 bg-white border border-gray-200 text-gray-800 px-4 py-3 rounded-xl">
             <Shirt size={18} /> <span className={lang === 'ar' ? 'font-cairo' : ''}>{t('matchOutfit', lang)}</span>
        </button>
        <button onClick={() => setView(ViewState.MATCH_RING)} className="flex-shrink-0 flex items-center gap-2 bg-white border border-gray-200 text-gray-800 px-4 py-3 rounded-xl">
             <Sparkles size={18} /> <span className={lang === 'ar' ? 'font-cairo' : ''}>{t('findSimilar', lang)}</span>
        </button>
      </div>

      {handProfile && (
          <div className="mb-6">
              <div className="bg-gradient-to-r from-deshret-red to-deshret-dark text-white rounded-xl p-4 shadow-lg relative overflow-hidden mb-4" onClick={() => setView(ViewState.HAND_PROFILE)}>
                   <div className="relative z-10">
                       <h3 className={`font-bold text-lg ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('welcome', lang)}, {currentUser?.name}</h3>
                       <p className="text-deshret-light opacity-90 text-sm">{t('usSize', lang)} {handProfile.estimatedSizeUS} • {handProfile.fingerShape}</p>
                   </div>
                   <Scan className="absolute right-[-10px] bottom-[-10px] w-24 h-24 opacity-20 rotate-12" />
              </div>
              <button 
                  onClick={() => setShowRecommendedOnly(!showRecommendedOnly)}
                  className={`text-xs font-bold px-3 py-1 rounded-full border transition-colors ${lang === 'ar' ? 'font-cairo' : ''} ${showRecommendedOnly ? 'bg-deshret-red text-white border-deshret-red' : 'bg-white text-gray-500 border-gray-300'}`}
              >
                  {showRecommendedOnly ? t('showingRecs', lang) : t('filterMe', lang)}
              </button>
          </div>
      )}

      <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>
          {t('royalCollection', lang)}
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full font-normal font-sans">{filteredProducts.length} {t('items', lang)}</span>
      </h2>
      
      <div className="grid grid-cols-2 gap-4">
        {filteredProducts.map(p => (
          <ProductCard 
              key={p.id} 
              product={p} 
              onAddToCart={(prod) => { addToCart(prod); }} 
              onTryOn={(prod) => { setActiveProduct(prod); setView(ViewState.AR_TRY_ON); }}
              lang={lang}
          />
        ))}
      </div>

      {isAdmin && (
          <div className="mt-8 bg-white border-t border-gray-200 pt-6">
             <h3 className="font-bold mb-4 flex items-center gap-2"><BarChart3 size={20}/> {t('adminDashboard', lang)}</h3>
             <div className="grid grid-cols-2 gap-4 mb-4">
                 <div className="bg-gray-50 p-4 rounded-lg text-center">
                     <div className="text-2xl font-bold">{orders.length}</div>
                     <div className="text-xs text-gray-500">{t('totalOrders', lang)}</div>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-lg text-center">
                     <div className="text-2xl font-bold">87%</div>
                     <div className="text-xs text-gray-500">{t('aiAccuracy', lang)}</div>
                 </div>
             </div>
          </div>
      )}
    </div>
  );

  const renderHandProfile = () => (
      <div className="min-h-screen bg-gray-50 pb-24" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
         {!handProfile ? (
             <div className="flex flex-col items-center justify-center h-screen p-6 text-center">
                 <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mb-6">
                     <UserCheck size={48} className="text-gray-400" />
                 </div>
                 <h2 className={`text-2xl font-bold mb-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('noProfile', lang)}</h2>
                 <p className={`text-gray-500 mb-8 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('noProfileDesc', lang)}</p>
                 <button onClick={() => setView(ViewState.SCAN)} className={`bg-deshret-red text-white px-8 py-3 rounded-xl font-bold shadow-lg ${lang === 'ar' ? 'font-cairo' : ''}`}>
                     {t('createProfile', lang)}
                 </button>
                 <button onClick={handleLogout} className={`mt-8 text-red-500 flex items-center gap-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>
                     <LogOut size={16}/> {t('logout', lang)}
                 </button>
             </div>
         ) : (
             <div>
                 <div className="bg-white p-6 shadow-sm">
                     <div className="flex items-center justify-between mb-6">
                        <button onClick={() => setView(ViewState.HOME)}><ArrowLeft className={lang === 'ar' ? 'rotate-180' : ''} /></button>
                        <h2 className={`font-bold text-lg ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('profile', lang)}</h2>
                        <button onClick={handleLogout} className="text-red-500 text-sm"><LogOut size={20}/></button>
                     </div>
                     <div className="flex gap-6 items-center">
                         <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-deshret-light shadow-lg">
                             <img src={`data:image/jpeg;base64,${handProfile.handImageBase64}`} className="w-full h-full object-cover" />
                         </div>
                         <div>
                             <h3 className="text-xl font-bold">{currentUser?.name}</h3>
                             <div className="text-sm text-gray-500 mt-1">{t('joined', lang)}: {formatDate(handProfile.createdAt, lang)}</div>
                             <div className="mt-2 inline-block bg-deshret-red text-white text-xs px-2 py-1 rounded">{t('size', lang)} {handProfile.estimatedSizeUS}</div>
                         </div>
                     </div>
                 </div>

                 <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <span className={`text-xs text-gray-400 uppercase ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('shape', lang)}</span>
                            <div className="font-bold text-gray-800">{handProfile.fingerShape}</div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <span className={`text-xs text-gray-400 uppercase ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('skinTone', lang)}</span>
                            <div className="font-bold text-gray-800">{handProfile.skinTone}</div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <span className={`text-xs text-gray-400 uppercase ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('nailShape', lang)}</span>
                            <div className="font-bold text-gray-800">{handProfile.nailShape || 'N/A'}</div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-deshret-red">
                        <h4 className={`font-bold mb-2 text-sm ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('aiAdvice', lang)}</h4>
                        <p className={`text-sm text-gray-600 leading-relaxed ${lang === 'ar' ? 'text-right' : ''}`}>{handProfile.recommendationReasoning}</p>
                    </div>

                    <h3 className={`font-bold mt-6 mb-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('recommendedForYou', lang)}</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {MOCK_PRODUCTS.slice(0,2).map(p => (
                             <ProductCard key={p.id} product={p} onAddToCart={addToCart} onTryOn={(prod) => { setActiveProduct(prod); setView(ViewState.AR_TRY_ON); }} lang={lang} />
                        ))}
                    </div>
                 </div>
             </div>
         )}
      </div>
  );

  const renderScan = () => {
    const [showInstructions, setShowInstructions] = useState(true);

    if (showInstructions) {
        return (
            <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
                    <Info className="w-12 h-12 text-deshret-red mx-auto mb-4" />
                    <h3 className={`text-xl font-bold mb-4 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('howToScan', lang)}</h3>
                    <ul className={`text-left text-sm text-gray-600 space-y-2 mb-6 list-disc pl-4 ${lang === 'ar' ? 'text-right pr-4 font-cairo' : ''}`}>
                        {t('scanInstructions', lang).map((inst, i) => <li key={i}>{inst}</li>)}
                    </ul>
                    <button onClick={() => setShowInstructions(false)} className={`w-full bg-deshret-black text-white py-3 rounded-xl font-bold ${lang === 'ar' ? 'font-cairo' : ''}`}>
                        {t('iUnderstand', lang)}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-black relative">
             <button onClick={() => setView(ViewState.HOME)} className="absolute top-4 left-4 z-30 text-white bg-black/50 p-2 rounded-full"><ArrowLeft size={20} /></button>
             <CameraCapture 
                onCapture={(b64) => handleHandAnalysis(b64, !handProfile)} 
                instruction={lang === 'en' ? "Top-down view of hand" : "صورة لليد من الأعلى"}
                allowUpload={true}
                overlay={
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30">
                        <div className="border-2 border-dashed border-deshret-red w-64 h-80 rounded-[3rem]" />
                    </div>
                }
             />
        </div>
    );
  };

  const renderCheckout = () => (
      <div className="min-h-screen bg-gray-50 p-4 pt-16 pb-24" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-2 mb-6">
              <button onClick={() => setView(ViewState.CART)}><ArrowLeft className={lang === 'ar' ? 'rotate-180' : ''}/></button>
              <h2 className={`text-2xl font-bold ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('checkout', lang)}</h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-4 space-y-4">
              <h3 className={`font-bold border-b pb-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('contactInfo', lang)}</h3>
              <input placeholder={t('fullName', lang)} className="w-full p-3 bg-gray-50 rounded-lg text-right-rtl" value={checkoutForm.fullName} onChange={e => setCheckoutForm({...checkoutForm, fullName: e.target.value})} />
              <input placeholder={t('phone', lang)} className="w-full p-3 bg-gray-50 rounded-lg text-right-rtl" value={checkoutForm.phone} onChange={e => setCheckoutForm({...checkoutForm, phone: e.target.value})} />
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-4 space-y-4">
              <h3 className={`font-bold border-b pb-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('shippingAddress', lang)}</h3>
              <input placeholder={t('address1', lang)} className="w-full p-3 bg-gray-50 rounded-lg text-right-rtl" value={checkoutForm.addressLine1} onChange={e => setCheckoutForm({...checkoutForm, addressLine1: e.target.value})} />
              <input placeholder={t('city', lang)} className="w-full p-3 bg-gray-50 rounded-lg text-right-rtl" value={checkoutForm.city} onChange={e => setCheckoutForm({...checkoutForm, city: e.target.value})} />
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-4">
              <h3 className={`font-bold border-b pb-4 mb-4 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('paymentMethod', lang)}</h3>
              <div className="grid grid-cols-2 gap-3">
                  {['Cash', 'Fawry', 'Vodafone Cash', 'Card'].map(m => (
                      <button key={m} onClick={() => setCheckoutForm({...checkoutForm, paymentMethod: m as any})}
                          className={`p-3 rounded-lg text-sm border ${checkoutForm.paymentMethod === m ? 'border-deshret-red bg-deshret-light/20 text-deshret-dark' : 'border-gray-200'}`}>
                          {m}
                      </button>
                  ))}
              </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-8">
              <div className="flex justify-between mb-2"><span className={lang === 'ar' ? 'font-cairo' : ''}>{t('subtotal', lang)}</span><span>{cart.reduce((a,b)=>a+b.price*b.quantity,0)} EGP</span></div>
              <div className="flex justify-between mb-2 text-deshret-red"><span className={lang === 'ar' ? 'font-cairo' : ''}>{t('deposit', lang)}</span><span>{(cart.reduce((a,b)=>a+b.price*b.quantity,0)*0.2).toFixed(0)} EGP</span></div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t"><span className={lang === 'ar' ? 'font-cairo' : ''}>{t('total', lang)}</span><span>{cart.reduce((a,b)=>a+b.price*b.quantity,0)} EGP</span></div>
          </div>

          <button onClick={handlePlaceOrder} className={`w-full bg-deshret-black text-white py-4 rounded-xl font-bold text-lg shadow-xl ${lang === 'ar' ? 'font-cairo' : ''}`}>
              {t('confirmOrder', lang)}
          </button>
      </div>
  );

  const renderAR = () => {
    const lightingStyles = {
        'normal': '',
        'warm': 'sepia-[.3] contrast-110',
        'cool': 'hue-rotate-15 contrast-110',
        'indoor': 'brightness-90'
    };
    
    const activeName = activeProduct ? (lang === 'ar' && activeProduct.nameAr ? activeProduct.nameAr : activeProduct.name) : '';

    return (
      <div className="h-screen bg-black relative overflow-hidden">
          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between z-50 mt-safe">
               <button onClick={() => setView(ViewState.HOME)} className="bg-black/40 text-white p-2 rounded-full backdrop-blur-md"><ArrowLeft size={20} /></button>
               <div className="flex gap-2">
                   <button className="bg-black/40 text-white p-2 rounded-full backdrop-blur-md"><Copy size={20} onClick={() => alert(t('screenshotSaved', lang))}/></button>
               </div>
          </div>

          {/* Use Hand Profile Image if available for better tracking simulation base */}
          {handProfile ? (
              <div className="relative w-full h-full">
                  <img src={`data:image/jpeg;base64,${handProfile.handImageBase64}`} className={`w-full h-full object-cover ${lightingStyles[arConfig.lighting as keyof typeof lightingStyles]}`} />
                  {activeProduct && (
                       <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 transition-transform duration-200"
                            style={{ 
                                transform: `translate(-50%, -50%) scale(${arConfig.scale}) rotateY(${arConfig.rotateY}deg)`,
                                filter: arConfig.shadow ? 'drop-shadow(0px 10px 5px rgba(0,0,0,0.5))' : 'none'
                            }}>
                           <img src={activeProduct.image} className="w-full object-contain mix-blend-multiply" />
                       </div>
                  )}
              </div>
          ) : (
              <CameraCapture 
                  onCapture={() => {}} 
                  instruction=""
                  allowUpload={false}
                  overlay={
                      activeProduct && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                               <div className="relative w-40 transition-transform" style={{ transform: `scale(${arConfig.scale}) rotateY(${arConfig.rotateY}deg)` }}>
                                   <img src={activeProduct.image} className="w-full object-contain drop-shadow-xl" />
                               </div>
                          </div>
                      )
                  }
              />
          )}
          
          {activeProduct && (
              <div className="absolute top-20 left-0 right-0 flex justify-center z-40 pointer-events-none">
                  <div className="bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm">
                      {activeName}
                  </div>
              </div>
          )}

          {/* AR Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-12 z-50 text-white pb-safe">
              <div className="flex justify-between items-center mb-4">
                  <button onClick={() => setArConfig(p => ({...p, rotateY: p.rotateY - 15}))}><ArrowLeft size={16}/></button>
                  <span className={`text-xs font-bold uppercase tracking-widest ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('rotate', lang)}</span>
                  <button onClick={() => setArConfig(p => ({...p, rotateY: p.rotateY + 15}))}><ChevronRight size={16}/></button>
              </div>

              <div className="flex gap-4 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                  {['normal', 'warm', 'cool', 'indoor'].map(l => (
                      <button key={l} onClick={() => setArConfig(p => ({...p, lighting: l}))} 
                          className={`px-3 py-1 rounded-full text-xs border ${arConfig.lighting === l ? 'bg-white text-black' : 'border-white/30'}`}>
                          {l}
                      </button>
                  ))}
              </div>

              <div className="flex gap-2">
                  <button onClick={() => { if(activeProduct) addToCart(activeProduct); setView(ViewState.HOME); }} className={`flex-1 bg-white text-black py-3 rounded-xl font-bold ${lang === 'ar' ? 'font-cairo' : ''}`}>
                      {t('add', lang)}
                  </button>
              </div>
          </div>
      </div>
    );
  };

  // --- Main Switch ---

  return (
    <div className={`min-h-screen bg-gray-50 font-sans text-gray-900 ${lang === 'ar' ? 'font-cairo' : ''}`}>
      {isLoading && <LoadingOverlay message={t('thinking', lang)} lang={lang} />}
      
      {view === ViewState.ONBOARDING && <Onboarding onComplete={() => { localStorage.setItem('deshret_onboarding', 'true'); setView(ViewState.LOGIN); }} lang={lang} />}
      {view === ViewState.LOGIN && renderAuth(true)}
      {view === ViewState.REGISTER && renderAuth(false)}
      
      {view === ViewState.HOME && renderHome()}
      {view === ViewState.SCAN && renderScan()}
      
      {view === ViewState.RESULTS && tempAnalysis && (
         <div className="h-screen bg-white p-6 pt-12 flex flex-col" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
             <h2 className={`text-2xl font-bold mb-4 text-center ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('analysisResult', lang)}</h2>
             <div className="bg-gray-100 p-6 rounded-2xl text-center mb-8">
                 <div className="text-4xl font-bold text-deshret-red mb-2">{tempAnalysis.estimatedSizeUS}</div>
                 <div className={`text-gray-500 uppercase tracking-widest text-xs ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('usSize', lang)}</div>
             </div>
             <button onClick={() => setView(ViewState.HOME)} className={`w-full bg-deshret-black text-white py-4 rounded-xl font-bold mt-auto ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('backHome', lang)}</button>
         </div>
      )}
      
      {view === ViewState.HAND_PROFILE && renderHandProfile()}
      {view === ViewState.AR_TRY_ON && renderAR()}
      {view === ViewState.CHECKOUT && renderCheckout()}
      
      {view === ViewState.MATCH_OUTFIT && (!matchResult ? 
          <div className="h-screen bg-black"><CameraCapture onCapture={handleOutfitMatch} allowUpload={true} instruction={t('takeOutfitPhoto', lang)} /></div> 
          : (
          <div className="min-h-screen bg-gray-50 p-4 pt-16" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <button onClick={() => setView(ViewState.HOME)} className="mb-4 p-2 bg-white rounded-full shadow-sm"><ArrowLeft className={lang === 'ar' ? 'rotate-180' : ''}/></button>
              <h2 className="text-2xl font-bold mb-2">{t('matchOutfit', lang)}</h2>
              <div className="bg-white p-4 rounded-xl shadow-sm mb-6 text-sm text-gray-600">
                  <Sparkles className="inline mx-2 text-deshret-red" size={16}/>
                  {matchResult.reasoning}
              </div>
              <div className="grid grid-cols-2 gap-4">
                  {matchResult.products.map(p => (
                      <ProductCard key={p.id} product={p} onAddToCart={addToCart} onTryOn={() => { setActiveProduct(p); setView(ViewState.AR_TRY_ON); }} lang={lang} />
                  ))}
              </div>
          </div>
          ))
      }
      
      {view === ViewState.MATCH_RING && (!matchResult ? 
          <div className="h-screen bg-black"><CameraCapture onCapture={handleRingMatch} allowUpload={true} instruction={t('takeRingPhoto', lang)} /></div> 
          : (
            <div className="min-h-screen bg-gray-50 p-4 pt-16" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <button onClick={() => setView(ViewState.HOME)} className="mb-4 p-2 bg-white rounded-full shadow-sm"><ArrowLeft className={lang === 'ar' ? 'rotate-180' : ''}/></button>
               <h2 className="text-2xl font-bold mb-2">{t('findSimilar', lang)}</h2>
                <div className="bg-white p-4 rounded-xl shadow-sm mb-6 text-sm text-gray-600">
                    <Sparkles className="inline mx-2 text-deshret-red" size={16}/>
                    {matchResult.reasoning}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    {matchResult.products.map(p => (
                        <ProductCard key={p.id} product={p} onAddToCart={addToCart} onTryOn={() => { setActiveProduct(p); setView(ViewState.AR_TRY_ON); }} lang={lang} />
                    ))}
                </div>
            </div>
          ))
      }
      
      {view === ViewState.ORDER_SUCCESS && (
          <div className="h-screen flex flex-col items-center justify-center p-8 text-center bg-white" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6"><Check size={48}/></div>
              <h2 className={`text-2xl font-bold mb-2 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('orderSuccess', lang)}</h2>
              <p className={`text-gray-500 mb-8 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('orderSuccessDesc', lang)} ID: {orders[orders.length-1]?.id}</p>
              <button onClick={() => setView(ViewState.HOME)} className={`w-full bg-deshret-black text-white py-4 rounded-xl font-bold ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('backHome', lang)}</button>
          </div>
      )}
      
      {view === ViewState.CART && (
          <div className="p-6 pt-16 h-screen bg-white flex flex-col" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <h2 className={`text-2xl font-bold mb-6 ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('cart', lang)}</h2>
              <div className="flex-1 overflow-y-auto">
                  {cart.map((item, i) => (
                      <div key={i} className="flex gap-4 border-b border-gray-100 pb-4 mb-4">
                          <img src={item.image} className="w-20 h-20 rounded-lg object-cover" />
                          <div>
                              <h3 className="font-bold">{lang === 'ar' && item.nameAr ? item.nameAr : item.name}</h3>
                              <p className="text-sm text-gray-500">{t('size', lang)}: {item.size} | x{item.quantity}</p>
                              <p className="font-bold text-deshret-red">{item.price * item.quantity} EGP</p>
                          </div>
                      </div>
                  ))}
              </div>
              {cart.length > 0 && (
                  <div className="pt-4 border-t">
                      <div className="flex justify-between font-bold text-xl mb-4"><span className={lang === 'ar' ? 'font-cairo' : ''}>{t('total', lang)}</span><span>{cart.reduce((a,b)=>a+b.price*b.quantity,0)} EGP</span></div>
                      <button onClick={() => setView(ViewState.CHECKOUT)} className={`w-full bg-deshret-red text-white py-4 rounded-xl font-bold ${lang === 'ar' ? 'font-cairo' : ''}`}>{t('checkout', lang)}</button>
                  </div>
              )}
               <BottomNav view={view} setView={setView} cartCount={cart.reduce((a,b) => a + b.quantity, 0)} lang={lang} />
          </div>
      )}
      
      {view === ViewState.CHAT && (
           <div className="flex flex-col h-screen bg-gray-50 pb-20" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
               <div className="bg-white p-4 shadow-sm border-b border-gray-100 pt-12 font-bold flex justify-between items-center">
                   <span className={lang === 'ar' ? 'font-cairo' : ''}>Deshret Assistant</span>
                   <span className="text-xs text-gray-400">AI</span>
               </div>
               <div className="flex-1 overflow-y-auto p-4 space-y-4">
                   {messages.map((m) => (
                       <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                           <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-deshret-red text-white' : 'bg-white border shadow-sm'}`}>{m.text}</div>
                       </div>
                   ))}
               </div>
               <div className="p-4 bg-white border-t flex gap-2">
                   <input value={inputMsg} onChange={e=>setInputMsg(e.target.value)} className="flex-1 bg-gray-100 rounded-full px-4" placeholder={t('askPlaceholder', lang)} onKeyDown={e=>e.key==='Enter'&& (async()=>{
                       if(!inputMsg) return;
                       const txt = inputMsg;
                       setMessages(p=>[...p, {id:Date.now().toString(), role:'user', text:txt}]);
                       setInputMsg('');
                       setIsLoading(true);
                       try { const res = await chatWithSalesAI(messages.map(m=>({role:m.role, parts:[{text:m.text}]})), txt, lang); setMessages(p=>[...p, {id:Date.now().toString(), role:'model', text:res}]); }
                       catch(e){console.error(e);} finally{setIsLoading(false);}
                   })()} />
               </div>
               <BottomNav view={view} setView={setView} cartCount={cart.reduce((a,b) => a + b.quantity, 0)} lang={lang} />
           </div>
      )}

      {view !== ViewState.ONBOARDING && view !== ViewState.AR_TRY_ON && view !== ViewState.SCAN && view !== ViewState.MATCH_OUTFIT && view !== ViewState.MATCH_RING && view !== ViewState.CART && view !== ViewState.CHAT && view !== ViewState.LOGIN && view !== ViewState.REGISTER && (
        <BottomNav view={view} setView={setView} cartCount={cart.reduce((a,b) => a + b.quantity, 0)} lang={lang} />
      )}
    </div>
  );
}