import React, { useState, useEffect } from "react";
import { 
  Volume2, 
  Plus, 
  Minus, 
  ShoppingCart, 
  Phone, 
  RotateCcw, 
  Tag, 
  Users, 
  AlertTriangle, 
  Home, 
  Check, 
  Search, 
  MapPin, 
  CreditCard, 
  Globe, 
  Sparkles, 
  Mic, 
  Wifi, 
  Send, 
  Trash2,
  PhoneCall,
  ChevronRight,
  Sparkle
} from "lucide-react";
import { PRODUCTS, SPAR_STORES, TRANSLATIONS } from "./data";
import { Language, TextSize, ThemeMode, Product, CartItem, SPARStore, Order, FamilyProfile } from "./types";
import { speakText, playVibe, playBeep } from "./utils/speech";
import { db } from "./utils/firebase";
import { doc, onSnapshot, setDoc, collection } from "firebase/firestore";

export default function App() {
  // App Config States
  const [lang, setLang] = useState<Language>("en");
  const [textSize, setTextSize] = useState<TextSize>("large");
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [enableSoundFeedback, setEnableSoundFeedback] = useState<boolean>(false);

  // Screen state: "home" | "browse" | "voice" | "specials" | "helper" | "cart" | "history" | "store-locator"
  const [currentScreen, setCurrentScreen] = useState<string>("home");

  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Selected Product Category for Browse
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Nearest Store State
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [nearestStore, setNearestStore] = useState<SPARStore>(SPAR_STORES[0]);
  const [gpsAllowed, setGpsAllowed] = useState<boolean>(true);

  // Last simulated order for "Repeat Last Order"
  const [lastOrder, setLastOrder] = useState<Order | null>({
    id: "ESP-9482",
    date: "04 July 2026",
    items: [
      { productId: "prod-bread-white", name: "Albany Superior White Bread 700g", quantity: 2, price: 18.99 },
      { productId: "prod-milk-2l", name: "Clover Fresh Full Cream Milk 2L", quantity: 1, price: 34.99 }
    ],
    total: 72.97,
    status: "Delivered",
    deliveryType: "delivery",
    paymentMethod: "cod"
  });

  // Active Orders History
  const [ordersHistory, setOrdersHistory] = useState<Order[]>([
    {
      id: "ESP-9211",
      date: "28 June 2026",
      items: [
        { productId: "prod-potatoes", name: "SPAR Fresh Potatoes 2kg Bag", quantity: 1, price: 39.99 },
        { productId: "prod-camphor", name: "Ingram's Camphor Cream Original 500g", quantity: 1, price: 54.99 }
      ],
      total: 94.98,
      status: "Delivered",
      deliveryType: "collect",
      paymentMethod: "snapscan"
    }
  ]);

  // Family Helper State
  const [familyProfile, setFamilyProfile] = useState<FamilyProfile>({
    elderName: "Gogo Mary Zuma",
    helperName: "Sipho Zuma",
    helperPhone: "072 345 6789",
    emergencyPhone: "082 911 1234",
    address: "House 24, Ngcobo Street, Orlando West, Soweto, 1804",
    notes: "Please call Sipho if Gogo is not answering her front door."
  });
  const [helperSyncStatus, setHelperSyncStatus] = useState<"idle" | "syncing" | "success">("idle");
  const [sharedListItems, setSharedListItems] = useState<any[]>([]);

  // Emergency Modal
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  // Voice Speech State
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceText, setVoiceText] = useState<string>("");
  const [parsedVoiceItems, setParsedVoiceItems] = useState<any[]>([]);
  const [voiceParsing, setVoiceParsing] = useState<boolean>(false);

  // Chat Buddy / Assistant State
  const [showChatBuddy, setShowChatBuddy] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<{ role: string; text: string }[]>([
    { role: "model", text: "Yebo Gogo! I am your EasySPAR Buddy. How can I help you find groceries today?" }
  ]);
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Checkout form states
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "details" | "success">("cart");
  const [deliveryType, setDeliveryType] = useState<"delivery" | "collect" | "call-confirm">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "snapscan" | "zapper" | "eft" | "cod">("cod");
  const [customAddress, setCustomAddress] = useState<string>("");
  const [customPhone, setCustomPhone] = useState<string>("");
  
  // Feedback Banner
  const [alertBanner, setAlertBanner] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Simulated GPS Location Finder
  const triggerGpsSimulation = () => {
    setGpsLoading(true);
    playActionFeedback("Finding nearest SPAR store via GPS. Isitholi sendawo.");
    setTimeout(() => {
      // Connect specifically to SPAR Bulwer as requested
      const bulwerStore = SPAR_STORES.find(s => s.id === "store-bulwer") || SPAR_STORES[0];
      setNearestStore(bulwerStore);
      setGpsLoading(false);
      showAlert("📍 " + bulwerStore.name + " connected successfully!", "success");
    }, 1500);
  };

  // Helper function for user touch feedback (vibrate, beep, speech)
  const playActionFeedback = (speakMsg: string, zuSpeakMsg?: string) => {
    playVibe();
    if (enableSoundFeedback) {
      playBeep();
      const txt = lang === "zu" && zuSpeakMsg ? zuSpeakMsg : speakMsg;
      speakText(txt, lang);
    }
  };

  const showAlert = (message: string, type: "success" | "info" = "info") => {
    setAlertBanner({ message, type });
    setTimeout(() => {
      setAlertBanner(null);
    }, 4000);
  };

  // Initial trigger
  useEffect(() => {
    triggerGpsSimulation();
    setCustomAddress(familyProfile.address);
    setCustomPhone(familyProfile.helperPhone);
  }, []);

  // Real-time Firestore listener for family helper list
  useEffect(() => {
    const docRef = doc(db, "sharedLists", "default");
    const unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSharedListItems(data.items || []);
      } else {
        // Fallback default list if document does not exist yet
        const defaultList = {
          id: "default",
          elderName: "Gogo Mary",
          helperName: "Sipho (Son)",
          items: [
            { id: "prod-bread-white", name: "Albany Superior White Bread 700g", category: "Bread", quantity: 1, price: 18.99 },
            { id: "prod-milk-2l", name: "Clover Fresh Full Cream Milk 2L", category: "Dairy", quantity: 2, price: 34.99 }
          ],
          updatedAt: new Date().toISOString()
        };
        setDoc(docRef, defaultList).catch(err => console.warn("Firestore setDoc warn:", err));
        setSharedListItems(defaultList.items);
      }
    }, (error) => {
      console.warn("Firestore sharedLists listener error, falling back to local list:", error);
    });

    return () => unsub();
  }, []);

  // Real-time Firestore listener for orders history
  useEffect(() => {
    const ordersCol = collection(db, "orders");
    const unsub = onSnapshot(ordersCol, (snapshot) => {
      const loadedOrders: Order[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        loadedOrders.push({
          id: d.id,
          date: d.date,
          items: d.items || [],
          total: d.total || 0,
          status: d.status || "Ordered",
          deliveryType: d.deliveryType || "delivery",
          paymentMethod: d.paymentMethod || "cod"
        } as Order);
      });
      if (loadedOrders.length > 0) {
        // Sort orders by id or date to keep consistent view
        setOrdersHistory(loadedOrders);
      }
    }, (error) => {
      console.warn("Firestore orders listener error:", error);
    });

    return () => unsub();
  }, []);

  // Pull items from family remote list into shopping cart
  const pullFamilyListToCart = () => {
    if (sharedListItems.length === 0) {
      playActionFeedback("No items in family list.", "Akukho zinto kuhlu lomndeni.");
      return;
    }

    let addedCount = 0;
    sharedListItems.forEach(item => {
      // Find matching real product or map with dummy product
      const realProd = PRODUCTS.find(p => p.id === item.id) || PRODUCTS[0];
      // Avoid duplicate inside the action loop
      setCart(prevCart => {
        const exists = prevCart.find(ci => ci.product.id === realProd.id);
        if (exists) {
          return prevCart.map(ci => ci.product.id === realProd.id ? { ...ci, quantity: ci.quantity + item.quantity } : ci);
        } else {
          return [...prevCart, { product: realProd, quantity: item.quantity }];
        }
      });
      addedCount += item.quantity;
    });

    playActionFeedback(`Added ${addedCount} family recommended groceries.`, `Kufakwe izinto zomndeni ezingu ${addedCount}.`);
    showAlert(`Added ${addedCount} items from Sipho's List!`, "success");
    setCurrentScreen("cart");
  };

  // Push updated family details/list back to Firestore and helper API
  const syncFamilyHelperList = async (currentCartItems: any[]) => {
    setHelperSyncStatus("syncing");
    const itemsToSync = currentCartItems.map(item => ({
      id: item.product.id,
      name: item.product.name.en,
      category: item.product.category,
      quantity: item.quantity,
      price: item.product.price
    }));

    try {
      // Sync to Firestore directly
      const docRef = doc(db, "sharedLists", "default");
      await setDoc(docRef, {
        id: "default",
        elderName: familyProfile.elderName,
        helperName: familyProfile.helperName,
        items: itemsToSync,
        updatedAt: new Date().toISOString()
      });
      setHelperSyncStatus("success");
      setTimeout(() => setHelperSyncStatus("idle"), 2500);
    } catch (e) {
      console.warn("Direct Firestore list sync failed, falling back to API proxy:", e);
      try {
        const res = await fetch("/api/family-helper/default", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            elderName: familyProfile.elderName,
            helperName: familyProfile.helperName,
            items: itemsToSync
          })
        });
        if (res.ok) {
          setHelperSyncStatus("success");
          setTimeout(() => setHelperSyncStatus("idle"), 2500);
        }
      } catch (err) {
        setHelperSyncStatus("idle");
      }
    }
  };

  // Cart operations
  const addToCart = (product: Product, count = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + count } : item);
      } else {
        return [...prev, { product, quantity: count }];
      }
    });
    playActionFeedback(`${product.name[lang]} added to basket.`, `${product.name[lang]} kufakwe kubhaskidi.`);
    showAlert(`+1 ${product.name[lang]} added!`, "success");
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      const item = prev.find(i => i.product.id === productId);
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        playActionFeedback("Removed from basket", "Kususwe kubhaskidi");
        return prev.filter(i => i.product.id !== productId);
      }
      playActionFeedback(`Quantity updated`, "Inani lishintshiwe");
      return prev.map(i => i.product.id === productId ? { ...i, quantity: newQty } : i);
    });
  };

  const clearCart = () => {
    setCart([]);
    playActionFeedback("Basket cleared", "Ubhaskidi ususiwe wonke");
  };

  // Repeat Previous Order Operation
  const handleRepeatOrder = () => {
    if (!lastOrder) return;
    
    // Convert previous items to current cart items
    const newItems: CartItem[] = [];
    lastOrder.items.forEach(oldItem => {
      const matchedProd = PRODUCTS.find(p => p.id === oldItem.productId);
      if (matchedProd) {
        newItems.push({ product: matchedProd, quantity: oldItem.quantity });
      }
    });

    if (newItems.length > 0) {
      setCart(newItems);
      playActionFeedback("Previous order copied to your basket!", "I-oda edlule ikopishwe kubhaskidi wakho!");
      showAlert("Loaded previous order!", "success");
      setCurrentScreen("cart");
      setCheckoutStep("cart");
    } else {
      playActionFeedback("No previous items found.", "Ayikho imikhiqizo edlule eyitholakele.");
    }
  };

  // Simulated Voice Speech Recognition & Gemini Parsing
  const simulateVoiceOrder = async (spokenSampleText: string) => {
    setIsListening(true);
    setVoiceText(spokenSampleText);
    playActionFeedback(`Understanding your words: "${spokenSampleText}"`, `Sihlaziya amazwi akho: "${spokenSampleText}"`);
    setVoiceParsing(true);

    try {
      const response = await fetch("/api/voice-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ speechText: spokenSampleText, language: lang === "en" ? "English" : "isiZulu" })
      });

      if (response.ok) {
        const result = await response.json();
        setParsedVoiceItems(result.items || []);
        playActionFeedback("Found items from your voice! Check below.", "Sithole imikhiqizo ngezwi lakho! Bheka ngezansi.");
      } else {
        throw new Error("Failed to parse");
      }
    } catch (err) {
      // Offline fallback parsing if API fails/timeout
      console.warn("AI Voice parse fallback activated");
      const simulatedParsed = [
        { productName: "Albany Superior White Bread 700g", quantity: 2, category: "Bread", estimatedPrice: 18.99, id: "prod-bread-white" },
        { productName: "Clover Fresh Full Cream Milk 2L", quantity: 1, category: "Dairy", estimatedPrice: 34.99, id: "prod-milk-2l" }
      ];
      setParsedVoiceItems(simulatedParsed);
      playActionFeedback("Offline assistant found groceries for you.", "Umsizi ongaphandle kwethungele ukudla.");
    } finally {
      setVoiceParsing(false);
      setIsListening(false);
    }
  };

  // Add all voice-parsed items to cart
  const addParsedVoiceToCart = () => {
    if (parsedVoiceItems.length === 0) return;

    parsedVoiceItems.forEach(item => {
      // Try to match standard products
      let matched = PRODUCTS.find(p => 
        p.name.en.toLowerCase().includes(item.productName.toLowerCase()) ||
        p.id === item.id
      );

      if (!matched) {
        // Fallback create custom dynamic product if it doesn't exist
        matched = {
          id: "custom-" + Date.now() + Math.random(),
          name: { en: item.productName, zu: item.productName },
          category: item.category || "Fresh Produce",
          price: item.estimatedPrice || 25.00,
          image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
          description: { en: "Dynamic custom item via voice command", zu: "Impahla eyingqayizivele ngezwi" },
          voiceText: { en: item.productName, zu: item.productName },
          isSpecial: false
        };
      }

      addToCart(matched, item.quantity);
    });

    setParsedVoiceItems([]);
    setVoiceText("");
    setCurrentScreen("cart");
  };

  // Simulated AI Chatbot Response
  const sendChatMessage = async () => {
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatHistory(prev => [...prev, { role: "user", text: userMsg }]);
    setChatMessage("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          cart: cart.map(i => ({ name: i.product.name.en, qty: i.quantity })),
          history: chatHistory.slice(-4)
        })
      });

      if (response.ok) {
        const data = await response.json();
        setChatHistory(prev => [...prev, { role: "model", text: data.reply }]);
        speakText(data.reply, lang);
      } else {
        throw new Error("Chat api failed");
      }
    } catch (e) {
      // offline friendly greeting responses
      setTimeout(() => {
        const replies = [
          "Yebo Gogo! I can help you find white bread, full cream milk, or camphor cream. Try adding them using our big green buttons!",
          "Ngiyakuzwa Gogo. U-Sipho usethele ukudla okumhlophe. Ungafaka isinkwa nobisi.",
          "I am EasySPAR assistant. I suggest the Clover Amasi or fresh sweet potatoes. We have specials today!"
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        setChatHistory(prev => [...prev, { role: "model", text: randomReply }]);
        speakText(randomReply, lang);
      }, 800);
    } finally {
      setChatLoading(false);
    }
  };

  // Submit checkout
  const submitOrder = async () => {
    const totalCost = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const orderId = "ESP-" + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      id: orderId,
      date: "Today, " + new Date().toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }),
      items: cart.map(i => ({
        productId: i.product.id,
        name: i.product.name[lang],
        quantity: i.quantity,
        price: i.product.price
      })),
      total: Number(totalCost.toFixed(2)),
      status: "Ordered",
      deliveryType: deliveryType,
      paymentMethod: paymentMethod
    };

    try {
      await setDoc(doc(db, "orders", orderId), {
        ...newOrder,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.warn("Error saving order directly to Firestore:", e);
    }

    setOrdersHistory(prev => [newOrder, ...prev]);
    setLastOrder(newOrder);
    
    // Trigger Sync update so Family Helper receives it
    syncFamilyHelperList(cart);

    // Speak out confirmation nicely
    const successMsg = lang === "en" 
      ? "Thank you! Your SPAR order is placed successfully. Gogo, we are on our way to deliver!" 
      : "Ngiyabonga kakhulu! I-oda lakho lifike kahle. Gogo, sesisendleleni yokuletha ukudla kwakho!";
    
    playActionFeedback(successMsg);
    setCheckoutStep("success");
    setCart([]); // Empty active cart
  };

  // Dynamic layout font configurations
  const textClassMap = {
    normal: {
      title: "text-2xl font-bold",
      subtitle: "text-base text-gray-600",
      body: "text-sm",
      btnText: "text-lg font-bold",
      productTitle: "text-base font-bold",
      price: "text-lg font-black"
    },
    large: {
      title: "text-4xl font-extrabold tracking-tight",
      subtitle: "text-xl font-bold text-gray-700",
      body: "text-lg font-semibold",
      btnText: "text-2xl font-black",
      productTitle: "text-xl font-extrabold",
      price: "text-2xl font-black text-emerald-800"
    },
    xl: {
      title: "text-5xl font-black tracking-tighter",
      subtitle: "text-2xl font-black text-gray-900",
      body: "text-xl font-bold",
      btnText: "text-3xl font-black uppercase tracking-wide",
      productTitle: "text-2xl font-black",
      price: "text-3xl font-black text-emerald-900"
    }
  };

  const tClass = textClassMap[textSize];

  // Theme styling overrides
  const isHighContrast = themeMode !== "light";
  const bgThemeClass = themeMode === "high-contrast-dark" ? "bg-black text-yellow-300" : "bg-white text-gray-900";
  const cardThemeClass = themeMode === "high-contrast-dark" ? "bg-zinc-900 border-4 border-yellow-300" : "bg-gray-50 border-2 border-gray-200";
  const textContrastClass = themeMode === "high-contrast-dark" ? "text-yellow-200" : "text-gray-900";
  const textMutedContrastClass = themeMode === "high-contrast-dark" ? "text-yellow-100 opacity-80" : "text-gray-500";
  
  const getButtonClass = (bgColor: string, hoverColor: string, isContrastInverted = false) => {
    if (themeMode === "high-contrast-dark") {
      return `border-4 border-yellow-300 bg-black text-yellow-300 hover:bg-zinc-900 rounded-[24px] transition-all py-5 px-6 flex items-center justify-center gap-3`;
    }
    if (themeMode === "high-contrast-light") {
      return `border-4 border-black bg-white text-black hover:bg-gray-100 rounded-[24px] transition-all py-5 px-6 flex items-center justify-center gap-3`;
    }
    return `${bgColor} ${hoverColor} text-white rounded-[28px] shadow-md transition-all py-5 px-6 flex items-center justify-center gap-4`;
  };

  const tr = TRANSLATIONS[lang];

  return (
    <div id="app-root" className={`min-h-screen ${bgThemeClass} font-sans flex flex-col justify-between transition-colors duration-300 pb-20`}>
      
      {/* Dynamic Alerts Banner */}
      {alertBanner && (
        <div id="alert-banner" className="fixed top-2 left-2 right-2 z-50 bg-yellow-400 text-black border-4 border-black font-black p-4 rounded-xl shadow-2xl flex items-center justify-between animate-bounce">
          <span className="text-xl flex items-center gap-3">
            <Sparkle className="fill-current w-6 h-6 shrink-0" />
            {alertBanner.message}
          </span>
          <button onClick={() => setAlertBanner(null)} className="px-4 py-2 bg-black text-white font-bold rounded-lg text-lg">
            OK
          </button>
        </div>
      )}

      {/* TOP ACCESSIBILITY ACTION BAR */}
      <div id="accessibility-toolbar" className="bg-emerald-950 text-white py-3 px-4 border-b-2 border-emerald-800 flex flex-wrap justify-between items-center gap-4">
        
        {/* Font controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold uppercase tracking-wider">{tr.fontSize}:</span>
          <div className="inline-flex rounded-lg overflow-hidden border border-emerald-700 bg-emerald-900">
            <button 
              id="font-normal"
              onClick={() => { setTextSize("normal"); playActionFeedback("Normal text size set", "Ubukhulu bombhalo ojwayelekile"); }}
              className={`px-3 py-1 text-sm font-bold ${textSize === "normal" ? "bg-white text-emerald-950" : "text-white"}`}
            >
              Aa
            </button>
            <button 
              id="font-large"
              onClick={() => { setTextSize("large"); playActionFeedback("Large text size set", "Ubukhulu bombhalo omkhulu"); }}
              className={`px-3 py-1 text-base font-bold ${textSize === "large" ? "bg-white text-emerald-950" : "text-white"}`}
            >
              Aa+
            </button>
            <button 
              id="font-xl"
              onClick={() => { setTextSize("xl"); playActionFeedback("Extra large text size set", "Ubukhulu bombhalo omkhulu kakhulu"); }}
              className={`px-3 py-1 text-lg font-black ${textSize === "xl" ? "bg-white text-emerald-950" : "text-white"}`}
            >
              Aa++
            </button>
          </div>
        </div>

        {/* Theme Toggles */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold uppercase tracking-wider">{tr.theme}:</span>
          <div className="inline-flex rounded-lg overflow-hidden border border-emerald-700 bg-emerald-900">
            <button 
              id="theme-light"
              onClick={() => { setThemeMode("light"); playActionFeedback("Standard Green Theme", "Isihloko esijwayelekile se-Green"); }}
              className={`px-3 py-1 text-xs font-bold ${themeMode === "light" ? "bg-emerald-500 text-white" : "text-white"}`}
            >
              🟢 SPAR Green
            </button>
            <button 
              id="theme-contrast-light"
              onClick={() => { setThemeMode("high-contrast-light"); playActionFeedback("High Contrast Light Mode", "Ukukhanya okukhulu"); }}
              className={`px-3 py-1 text-xs font-bold ${themeMode === "high-contrast-light" ? "bg-black text-white" : "text-white"}`}
            >
              🔲 High Contrast Light
            </button>
            <button 
              id="theme-contrast-dark"
              onClick={() => { setThemeMode("high-contrast-dark"); playActionFeedback("High Contrast Dark Mode", "Ubumnyama obukhulu"); }}
              className={`px-3 py-1 text-xs font-bold ${themeMode === "high-contrast-dark" ? "bg-yellow-400 text-black font-black" : "text-white"}`}
            >
              🔳 High Contrast Dark
            </button>
          </div>
        </div>

        {/* Audio helper toggle */}
        <button 
          id="toggle-feedback"
          onClick={() => {
            const val = !enableSoundFeedback;
            setEnableSoundFeedback(val);
            playVibe();
            if (val) {
              speakText("Voice guide enabled", lang);
            }
          }}
          className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-2 ${enableSoundFeedback ? "bg-emerald-500 text-white" : "bg-zinc-800 text-zinc-400"}`}
        >
          <Volume2 className="w-4 h-4" />
          {enableSoundFeedback ? "🔊 Voice Guide: ON" : "🔇 Voice Guide: OFF"}
        </button>
      </div>

      {/* HEADER SECTION WITH BRAND & LANGUAGE TOGGLE */}
      <header id="main-header" className="py-6 px-6 border-b-4 border-emerald-700 bg-[#00703C] text-white flex flex-col md:flex-row justify-between items-center gap-4 shadow-md">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => { playActionFeedback("Home Screen", "Ekhaya"); setCurrentScreen("home"); }}>
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-md shrink-0">
            {/* Elegant SPAR inspired Pine Tree logo */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#00703C" className="w-10 h-10">
              <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight italic flex items-center gap-2">
              {tr.appName}
              <span className="text-xs bg-yellow-400 text-black not-italic px-2 py-0.5 rounded-full uppercase font-black tracking-widest">
                SENIOR
              </span>
            </h1>
            <p className="text-sm font-bold opacity-90">{lang === "en" ? "🇿🇦 Senior Grocery Care" : "🇿🇦 Ukuthenga Kuka-Gogo"}</p>
          </div>
        </div>

        {/* Nearest SPAR and GPS tracker info */}
        <div className="flex flex-col items-center md:items-end text-center md:text-right gap-1 bg-emerald-900 bg-opacity-40 p-2.5 rounded-xl border border-emerald-600">
          <div className="flex items-center gap-1.5 text-yellow-300 font-bold text-sm">
            <MapPin className="w-4 h-4 text-yellow-300 shrink-0" />
            <span>{tr.nearestStore}:</span>
          </div>
          <p className="text-lg font-black tracking-tight text-white">{nearestStore.name}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-emerald-950 text-emerald-200 px-2 py-0.5 rounded font-mono font-bold">{nearestStore.distance} away</span>
            <button 
              id="btn-re-gps"
              onClick={triggerGpsSimulation} 
              className="text-xs underline text-yellow-300 font-bold hover:text-white"
              disabled={gpsLoading}
            >
              {gpsLoading ? tr.findingStore : "🔄 Refresh GPS / Shintsha"}
            </button>
          </div>
        </div>

        {/* LARGE LANGUAGE SWITCHER */}
        <div className="flex bg-emerald-950 p-1.5 rounded-2xl border-2 border-emerald-600">
          <button 
            id="lang-en"
            onClick={() => { setLang("en"); speakText("English language selected", "en"); showAlert("Language: English", "info"); }}
            className={`px-5 py-3 rounded-xl font-black text-xl transition-all ${lang === "en" ? "bg-white text-[#00703C] shadow-md" : "text-white opacity-85 hover:opacity-100"}`}
          >
            🇿🇦 English
          </button>
          <button 
            id="lang-zu"
            onClick={() => { setLang("zu"); speakText("isiZulu language selected", "zu"); showAlert("Ulimi: isiZulu", "info"); }}
            className={`px-5 py-3 rounded-xl font-black text-xl transition-all ${lang === "zu" ? "bg-white text-[#00703C] shadow-md" : "text-white opacity-85 hover:opacity-100"}`}
          >
            🇿🇦 isiZulu
          </button>
        </div>
      </header>

      {/* CENTRAL LAYOUT CONTROLLER */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* Load-shedding connection fallback banner */}
        <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-900 p-3 rounded-r-lg mb-6 flex items-center justify-between text-sm font-bold gap-2">
          <div className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-amber-600 animate-pulse shrink-0" />
            <span>💡 Load Shedding-Friendly Mode Active: Offline catalog cached. Works on slow connection.</span>
          </div>
          <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded">Fast Load</span>
        </div>

        {/* ----------------- SCREEN: HOME ----------------- */}
        {currentScreen === "home" && (
          <div id="home-screen" className="space-y-6">
            
            {/* Gogo Welcome Greeting Card */}
            <div className={`p-6 rounded-[28px] ${cardThemeClass} text-center space-y-2 relative overflow-hidden shadow-sm`}>
              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {lang === "en" ? "Yebo, Siyakwamukela! 👋" : "Sawubona, Gogo! 👋"}
              </h2>
              <p className={`${tClass.subtitle} ${textMutedContrastClass}`}>
                {tr.tagline}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <span className="bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-full text-base">
                  🟢 SPAR Store Link: {nearestStore.name}
                </span>
                <span className="bg-amber-100 text-amber-900 font-bold px-3 py-1 rounded-full text-base">
                  ☎️ Phone: {nearestStore.phone}
                </span>
              </div>
            </div>

            {/* MAIN SIMPLE DENSE LARGE HOME BUTTONS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* BUTTON 1: Order Groceries */}
              <button 
                id="home-btn-order"
                onClick={() => {
                  playActionFeedback("Opening grocery catalog. Buka yonke imikhiqizo yakwa-SPAR.", "Sivula ikhathalogi yokudla.");
                  setCurrentScreen("browse");
                }}
                className={`${getButtonClass("bg-emerald-600", "hover:bg-emerald-700")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.orderGroceries}</span>
                  <span className="text-lg opacity-90 block italic font-bold">
                    {lang === "en" ? "Browse & buy with big pictures" : "Thenga ukudla ngezithombe ezinkulu"}
                  </span>
                </div>
              </button>

              {/* BUTTON 2: Order by Voice */}
              <button 
                id="home-btn-voice"
                onClick={() => {
                  playActionFeedback("Opening voice ordering. Khuluma oda yakho la.", "Vula i-oda ngezwi.");
                  setCurrentScreen("voice");
                }}
                className={`${getButtonClass("bg-[#00703C]", "hover:bg-emerald-800")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-yellow-400 text-black rounded-full flex items-center justify-center shrink-0 animate-pulse">
                  <Mic className="w-12 h-12" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.voiceOrder}</span>
                  <span className="text-lg opacity-90 block italic font-bold text-yellow-300">
                    {lang === "en" ? "Speak items instead of typing" : "Khuluma esikhundleni sokubhala"}
                  </span>
                </div>
              </button>

              {/* BUTTON 3: Specials */}
              <button 
                id="home-btn-specials"
                onClick={() => {
                  playActionFeedback("Opening weekly specials. Bheka izaphulelo kuleli sonto.", "Bheka izaphulelo ze-SPAR.");
                  setCurrentScreen("specials");
                }}
                className={`${getButtonClass("bg-amber-600", "hover:bg-amber-700")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center shrink-0">
                  <Tag className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.specials}</span>
                  <span className="text-lg opacity-90 block italic font-bold">
                    {lang === "en" ? "View items on special discounts" : "Bona imikhiqizo engaphansi kwesaphulelo"}
                  </span>
                </div>
              </button>

              {/* BUTTON 4: Call to Order */}
              <button 
                id="home-btn-call"
                onClick={() => {
                  playActionFeedback("Opening Direct Phone order option. Ukushaya ucingo lokuthenga.", "Sivula ifoni ye-oda.");
                  setCurrentScreen("store-locator");
                }}
                className={`${getButtonClass("bg-blue-600", "hover:bg-blue-700")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center shrink-0">
                  <Phone className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.callToOrder}</span>
                  <span className="text-lg opacity-90 block italic font-bold">
                    {lang === "en" ? "Fona instantly to nearest SPAR" : "Shayela isitolo esiseduze nawe"}
                  </span>
                </div>
              </button>

              {/* BUTTON 5: Repeat Last Order */}
              <button 
                id="home-btn-repeat"
                onClick={() => {
                  playActionFeedback("Preparing to repeat your last order.", "Silungiselela ukuphinda i-oda lakho lokugcina.");
                  handleRepeatOrder();
                }}
                className={`${getButtonClass("bg-zinc-700", "hover:bg-zinc-800")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center shrink-0">
                  <RotateCcw className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.repeatOrder}</span>
                  <span className="text-lg opacity-90 block italic font-bold text-emerald-300">
                    {lang === "en" ? `Buy again: 2x White Bread & Milk (R72.97)` : "Thenga futhi i-oda lakho elidlule"}
                  </span>
                </div>
              </button>

              {/* BUTTON 6: Family Helper */}
              <button 
                id="home-btn-helper"
                onClick={() => {
                  playActionFeedback("Opening Family Helper. Izinto ezivela emndenini wakho.", "Umsizi womndeni.");
                  setCurrentScreen("helper");
                }}
                className={`${getButtonClass("bg-violet-700", "hover:bg-violet-800")} flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left h-40`}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center shrink-0">
                  <Users className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <span className={`${tClass.btnText} block`}>{tr.familyHelper}</span>
                  <span className="text-lg opacity-90 block italic font-bold text-yellow-300">
                    {lang === "en" ? `Sipho sent ${sharedListItems.length} items to your app` : "Buka uhlu oluthunyelwe ngomndeni wakho"}
                  </span>
                </div>
              </button>
            </div>

            {/* DEDICATED BOTTOM EMERGENCY HELP ACTIONS */}
            <div className="pt-6 border-t-4 border-dashed border-red-500">
              <button 
                id="home-btn-emergency"
                onClick={() => {
                  playActionFeedback("Alert! Opening emergency call options. Usizo oluphuthumayo.", "Sivula usizo oluphuthumayo.");
                  setShowEmergencyModal(true);
                }}
                className="w-full py-7 px-8 bg-red-600 hover:bg-red-700 text-white rounded-[32px] font-black text-3xl uppercase tracking-wider flex items-center justify-center gap-6 shadow-xl border-4 border-yellow-300 animate-pulse min-h-[80px]"
              >
                <AlertTriangle className="w-14 h-14 text-white animate-bounce shrink-0" />
                <div className="text-left">
                  <span className="block text-4xl">{tr.emergencyHelp}</span>
                  <span className="block text-xl opacity-90 font-bold italic lowercase">
                    {lang === "en" ? "Tap for one-touch calling to family & ambulance help" : "Thinta lapha ukuze uthole usizo oluphuthumayo"}
                  </span>
                </div>
              </button>
            </div>

            {/* FOOTER TIPS BAR */}
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-950 font-bold text-center border-2 border-emerald-200">
              {tr.vibrationText}
            </div>
          </div>
        )}

        {/* ----------------- SCREEN: BROWSE PRODUCTS ----------------- */}
        {currentScreen === "browse" && (
          <div id="browse-screen" className="space-y-6">
            
            {/* Header navigator */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="browse-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {lang === "en" ? "🛒 Browse SPAR Groceries" : "🛒 Thola ukudla kwa-SPAR"}
              </h2>

              {/* Floating basket button */}
              <button 
                id="browse-view-cart"
                onClick={() => { playActionFeedback("Opening shopping basket", "Sivula ubhaskidi"); setCurrentScreen("cart"); }}
                className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl rounded-2xl flex items-center gap-3 relative shadow-lg"
              >
                <ShoppingCart className="w-7 h-7" />
                <span>{tr.cart} ({cart.reduce((acc, i) => acc + i.quantity, 0)})</span>
                {cart.length > 0 && (
                  <span className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 text-black border-2 border-black rounded-full flex items-center justify-center font-black text-lg">
                    {cart.reduce((acc, i) => acc + i.quantity, 0)}
                  </span>
                )}
              </button>
            </div>

            {/* CATEGORY SWITCHER CAROUSEL (Senior Friendly - Giant Buttons) */}
            <div className="space-y-2">
              <p className={`${tClass.subtitle} ${textContrastClass}`}>{tr.categories}:</p>
              <div className="flex flex-wrap gap-3">
                {["All", "Fresh Produce", "Bread", "Dairy", "Meat", "Frozen Food", "Drinks", "Toiletries"].map((cat) => (
                  <button
                    key={cat}
                    id={`cat-btn-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => {
                      playActionFeedback(`Selected category: ${cat}`, `Ukhethe ifolda: ${cat}`);
                      setSelectedCategory(cat);
                    }}
                    className={`px-6 py-4 text-xl font-black rounded-2xl transition-all border-3 ${
                      selectedCategory === cat
                        ? "bg-emerald-600 text-white border-emerald-800 shadow-md scale-105"
                        : `${cardThemeClass} ${textContrastClass} border-gray-300 hover:bg-gray-100`
                    }`}
                  >
                    {cat === "All" ? (lang === "en" ? "All Items" : "Konke") : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* LIST OF PRODUCTS Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {PRODUCTS.filter(p => selectedCategory === "All" || p.category === selectedCategory).map((product) => {
                const quantityInCart = cart.find(ci => ci.product.id === product.id)?.quantity || 0;
                return (
                  <div 
                    key={product.id} 
                    id={`product-card-${product.id}`}
                    className={`rounded-[32px] overflow-hidden ${cardThemeClass} p-5 flex flex-col justify-between gap-4 shadow-md transition-transform hover:scale-[1.01]`}
                  >
                    
                    {/* Visual details */}
                    <div className="relative">
                      <img 
                        src={product.image} 
                        alt={product.name[lang]} 
                        className="w-full h-56 object-cover rounded-[24px] border-2 border-emerald-700 bg-gray-100"
                      />
                      {product.isSpecial && (
                        <div className="absolute top-3 left-3 bg-yellow-400 text-black border-2 border-black font-black uppercase text-base px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 animate-pulse">
                          <Tag className="w-4 h-4" />
                          <span>SPECIAL / IZAPHULELO</span>
                        </div>
                      )}

                      {/* SPEAK READ ALOUD PRODUCT INFORMATION */}
                      <button 
                        id={`speak-btn-${product.id}`}
                        onClick={() => {
                          playVibe();
                          speakText(product.voiceText[lang], lang);
                          showAlert(`Reading: ${product.name[lang]}`);
                        }}
                        className="absolute bottom-3 right-3 p-4 bg-yellow-400 text-black hover:bg-yellow-500 rounded-full shadow-lg border-2 border-black"
                        title="Read product name aloud"
                      >
                        <Volume2 className="w-8 h-8" />
                      </button>
                    </div>

                    {/* Descriptive Details */}
                    <div className="space-y-2">
                      <h3 className={`${tClass.productTitle} ${textContrastClass}`}>
                        {product.name[lang]}
                      </h3>
                      <p className={`${tClass.body} ${textMutedContrastClass} line-clamp-2`}>
                        {product.description[lang]}
                      </p>
                    </div>

                    {/* Pricing */}
                    <div className="flex justify-between items-baseline pt-2">
                      <div className="flex flex-col">
                        {product.originalPrice && (
                          <span className="text-base line-through text-red-500 font-bold">
                            R {product.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <span className={`${tClass.price} text-emerald-800`}>
                          R {product.price.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-500 bg-gray-200 px-3 py-1 rounded-full">{product.category}</span>
                    </div>

                    {/* Senior friendly large add-subtract controls */}
                    <div className="pt-2 border-t border-gray-200 flex items-center justify-between gap-4">
                      {quantityInCart === 0 ? (
                        <button
                          id={`add-cart-${product.id}`}
                          onClick={() => addToCart(product, 1)}
                          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl rounded-2xl flex items-center justify-center gap-3 transition-colors h-[60px]"
                        >
                          <Plus className="w-6 h-6" />
                          <span>{tr.addCart}</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between w-full bg-emerald-100 p-2 rounded-2xl border-2 border-emerald-400 h-[60px]">
                          <button
                            id={`minus-cart-${product.id}`}
                            onClick={() => updateQuantity(product.id, -1)}
                            className="w-14 h-12 bg-white text-emerald-950 rounded-xl flex items-center justify-center font-black text-2xl border border-emerald-300"
                          >
                            <Minus className="w-6 h-6" />
                          </button>
                          
                          <span className="text-2xl font-black text-emerald-950 px-4">
                            {quantityInCart}
                          </span>

                          <button
                            id={`plus-cart-${product.id}`}
                            onClick={() => addToCart(product, 1)}
                            className="w-14 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-black text-2xl"
                          >
                            <Plus className="w-6 h-6" />
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* ----------------- SCREEN: VOICE ASSISTANT ORDERING ----------------- */}
        {currentScreen === "voice" && (
          <div id="voice-screen" className="space-y-6">
            
            {/* Header Navigator */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="voice-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {lang === "en" ? "🎙️ Voice Ordering Assistant" : "🎙️ Oda Ngokukhuluma Ngezwi"}
              </h2>
            </div>

            {/* Interactive instructions card */}
            <div className={`p-6 rounded-[28px] ${cardThemeClass} space-y-4`}>
              <h3 className={`${tClass.subtitle} ${textContrastClass}`}>
                {tr.voiceOrder}
              </h3>
              <p className={`${tClass.body} ${textMutedContrastClass}`}>
                {tr.voiceOrderDesc}
              </p>
              
              <div className="p-4 bg-emerald-50 text-emerald-950 font-bold rounded-2xl border-2 border-emerald-200">
                🗣️ <span className="underline">We support 5 South African languages</span>: English, isiZulu, Afrikaans, isiXhosa, Sesotho. Speak naturally, we use Gemini 3.5-flash to understand you!
              </div>
            </div>

            {/* SAMPLES TO CLICK & SIMULATE */}
            <div className="space-y-3">
              <p className="text-lg font-black text-emerald-800">
                {lang === "en" ? "Click a sample speech request below to test parsing:" : "Qhafaza isibonelo somusho ngezwi ngezansi:"}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  id="voice-sample-1"
                  onClick={() => simulateVoiceOrder("I need two loaves of Albany bread, some SPAR fresh potatoes, milk and camphor cream.")}
                  className="p-5 bg-white border-2 border-emerald-400 hover:bg-emerald-50 rounded-2xl text-left text-lg font-bold text-emerald-950 shadow-sm flex items-start gap-3"
                >
                  <span className="text-2xl mt-0.5">🗣️</span>
                  <span>"I need two loaves of Albany bread, some SPAR fresh potatoes, milk and camphor cream." (English)</span>
                </button>

                <button
                  id="voice-sample-2"
                  onClick={() => simulateVoiceOrder("Ngidinga ubisi olugcwele lwakwa Clover, amazambane amabili, nenyama yenkomo rump steak.")}
                  className="p-5 bg-white border-2 border-emerald-400 hover:bg-emerald-50 rounded-2xl text-left text-lg font-bold text-emerald-950 shadow-sm flex items-start gap-3"
                >
                  <span className="text-2xl mt-0.5">🗣️</span>
                  <span>"Ngidinga ubisi olugcwele lwakwa Clover, amazambane amabili, nenyama yenkomo rump steak." (isiZulu)</span>
                </button>

                <button
                  id="voice-sample-3"
                  onClick={() => simulateVoiceOrder("Get me oranges, fish fingers on special, and hot dog rolls for the family.")}
                  className="p-5 bg-white border-2 border-emerald-400 hover:bg-emerald-50 rounded-2xl text-left text-lg font-bold text-emerald-950 shadow-sm flex items-start gap-3"
                >
                  <span className="text-2xl mt-0.5">🗣️</span>
                  <span>"Get me oranges, fish fingers on special, and hot dog rolls for the family." (English)</span>
                </button>

                <button
                  id="voice-sample-4"
                  onClick={() => simulateVoiceOrder("Amasi lwakwa Clover, isinkwa esimhlophe, nensipho Sunlight bath soap.")}
                  className="p-5 bg-white border-2 border-emerald-400 hover:bg-emerald-50 rounded-2xl text-left text-lg font-bold text-emerald-950 shadow-sm flex items-start gap-3"
                >
                  <span className="text-2xl mt-0.5">🗣️</span>
                  <span>"Amasi lwakwa Clover, isinkwa esimhlophe, nensipho Sunlight bath soap." (isiZulu)</span>
                </button>
              </div>
            </div>

            {/* MANUAL TYPE WRITER BACKUP FOR DEMO */}
            <div className={`p-6 rounded-2xl ${cardThemeClass} space-y-4`}>
              <p className="text-lg font-bold text-emerald-800">✍️ Or type a custom spoken shopping list to test AI parsing:</p>
              <div className="flex gap-2">
                <input 
                  id="voice-custom-text"
                  type="text"
                  placeholder="e.g. Please bring me 2 cold cokes, white bread, and sunlight soap"
                  className="flex-1 p-4 rounded-xl border-2 border-gray-300 text-lg text-black bg-white focus:border-emerald-600"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      simulateVoiceOrder((e.target as HTMLInputElement).value);
                    }
                  }}
                />
                <button
                  id="voice-submit-custom"
                  onClick={() => {
                    const el = document.getElementById("voice-custom-text") as HTMLInputElement;
                    if (el && el.value) {
                      simulateVoiceOrder(el.value);
                    }
                  }}
                  className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-lg shrink-0"
                >
                  Send to AI
                </button>
              </div>
            </div>

            {/* LISTENING STATUS AND SPINNER */}
            {voiceParsing && (
              <div className="p-8 bg-amber-50 text-amber-900 border-2 border-amber-400 rounded-2xl text-center space-y-4">
                <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <h4 className="text-2xl font-black">AI is Parsing your South African Shopping List...</h4>
                <p className="text-lg italic text-amber-800">"Analyzing your accents, brand matching to SPAR categories and ZAR prices"</p>
              </div>
            )}

            {/* RESULTS FROM SPEECH TO SHOPPING BASKET */}
            {parsedVoiceItems.length > 0 && !voiceParsing && (
              <div className="p-6 bg-emerald-50 border-4 border-emerald-600 rounded-[32px] space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b-2 border-emerald-200 pb-3">
                  <h4 className="text-2xl font-black text-emerald-950">
                    {tr.speakSuccess}
                  </h4>
                  <span className="text-sm bg-emerald-600 text-white px-3 py-1 rounded-full font-bold">Gemini Matcher</span>
                </div>

                <div className="space-y-3">
                  {parsedVoiceItems.map((item, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-emerald-200 flex justify-between items-center">
                      <div>
                        <p className="text-lg font-bold text-emerald-950">{item.productName}</p>
                        <p className="text-sm text-gray-500 font-bold uppercase">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-emerald-800">Qty: {item.quantity}</p>
                        <p className="text-sm text-gray-500 font-bold">Est: R {Number(item.estimatedPrice).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  id="voice-add-all-cart"
                  onClick={addParsedVoiceToCart}
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-2xl rounded-2xl shadow-lg flex items-center justify-center gap-3"
                >
                  <Plus className="w-7 h-7" />
                  <span>🛒 Add These to My Shopping Basket Now!</span>
                </button>
              </div>
            )}

          </div>
        )}

        {/* ----------------- SCREEN: WEEKLY SPAR SPECIALS ----------------- */}
        {currentScreen === "specials" && (
          <div id="specials-screen" className="space-y-6">
            
            {/* Header Navigator */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="specials-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {tr.specials}
              </h2>

              <button 
                id="specials-view-cart"
                onClick={() => { playActionFeedback("Opening shopping basket", "Sivula ubhaskidi"); setCurrentScreen("cart"); }}
                className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl rounded-2xl flex items-center gap-3 relative shadow-lg"
              >
                <ShoppingCart className="w-7 h-7" />
                <span>{tr.cart} ({cart.reduce((acc, i) => acc + i.quantity, 0)})</span>
              </button>
            </div>

            {/* SPECIALS BANNER INFO */}
            <div className="p-6 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-[32px] space-y-2 shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Tag className="w-40 h-40" />
              </div>
              <h3 className="text-3xl font-black">🔥 SAVE BIG THIS WEEK GOGO!</h3>
              <p className="text-xl font-bold">Participating stores only. Valid until Sunday. Standard South African products with heavy discounts.</p>
            </div>

            {/* List only items that are specials */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {PRODUCTS.filter(p => p.isSpecial).map((product) => {
                const quantityInCart = cart.find(ci => ci.product.id === product.id)?.quantity || 0;
                return (
                  <div 
                    key={product.id} 
                    id={`special-card-${product.id}`}
                    className={`rounded-[32px] overflow-hidden ${cardThemeClass} p-5 flex flex-col justify-between gap-4 shadow-md border-t-8 border-t-amber-500`}
                  >
                    <div className="relative">
                      <img 
                        src={product.image} 
                        alt={product.name[lang]} 
                        className="w-full h-52 object-cover rounded-[24px] border-2 border-emerald-700"
                      />
                      <div className="absolute top-3 left-3 bg-red-600 text-white border-2 border-white font-black uppercase text-base px-3 py-1 rounded-full shadow-md">
                        SAVE R {(product.originalPrice! - product.price).toFixed(2)}
                      </div>

                      <button 
                        id={`special-speak-${product.id}`}
                        onClick={() => {
                          playVibe();
                          speakText(product.voiceText[lang], lang);
                          showAlert(`Reading aloud: ${product.name[lang]}`);
                        }}
                        className="absolute bottom-3 right-3 p-4 bg-yellow-400 text-black hover:bg-yellow-500 rounded-full shadow-lg border-2 border-black"
                      >
                        <Volume2 className="w-8 h-8" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h3 className={`${tClass.productTitle} ${textContrastClass}`}>
                        {product.name[lang]}
                      </h3>
                      <p className={`${tClass.body} ${textMutedContrastClass}`}>
                        {product.description[lang]}
                      </p>
                    </div>

                    <div className="flex justify-between items-baseline pt-2">
                      <div className="flex flex-col">
                        <span className="text-base line-through text-red-500 font-bold">
                          Was R {product.originalPrice?.toFixed(2)}
                        </span>
                        <span className={`${tClass.price} text-emerald-800`}>
                          Now R {product.price.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full uppercase tracking-wider">On Special</span>
                    </div>

                    <div className="pt-2 border-t border-gray-200">
                      {quantityInCart === 0 ? (
                        <button
                          id={`special-add-${product.id}`}
                          onClick={() => addToCart(product, 1)}
                          className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white font-black text-xl rounded-2xl flex items-center justify-center gap-3 transition-colors h-[60px]"
                        >
                          <Plus className="w-6 h-6" />
                          <span>Add Special to Basket</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between w-full bg-amber-100 p-2 rounded-2xl border-2 border-amber-400 h-[60px]">
                          <button
                            id={`special-minus-${product.id}`}
                            onClick={() => updateQuantity(product.id, -1)}
                            className="w-14 h-12 bg-white text-amber-950 rounded-xl flex items-center justify-center font-black text-2xl"
                          >
                            <Minus className="w-6 h-6" />
                          </button>
                          
                          <span className="text-2xl font-black text-amber-950 px-4">
                            {quantityInCart}
                          </span>

                          <button
                            id={`special-plus-${product.id}`}
                            onClick={() => addToCart(product, 1)}
                            className="w-14 h-12 bg-amber-600 text-white rounded-xl flex items-center justify-center font-black text-2xl"
                          >
                            <Plus className="w-6 h-6" />
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* ----------------- SCREEN: FAMILY REMOTE HELPER ----------------- */}
        {currentScreen === "helper" && (
          <div id="helper-screen" className="space-y-6">
            
            {/* Header Navigator */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="helper-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {tr.familyHelperTitle}
              </h2>
            </div>

            {/* Connection Status Card */}
            <div className="p-6 bg-violet-50 border-4 border-violet-600 text-violet-950 rounded-[32px] space-y-4">
              <div className="flex items-center gap-3">
                <Users className="w-10 h-10 text-violet-700" />
                <h3 className="text-2xl font-black text-violet-950">
                  {tr.helperConnected}
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-base">
                <div className="p-4 bg-white rounded-xl border border-violet-200">
                  <p className="text-sm text-violet-700 font-bold uppercase">Family Member Name</p>
                  <p className="text-lg font-black">{familyProfile.helperName} (Son)</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-violet-200">
                  <p className="text-sm text-violet-700 font-bold uppercase">Remote Mobile Number</p>
                  <p className="text-lg font-black">{familyProfile.helperPhone}</p>
                </div>
              </div>
            </div>

            {/* LIST PUSHED FROM SIPHO (SIMULATED ENDPOINT SYNC) */}
            <div className={`p-6 rounded-[32px] ${cardThemeClass} space-y-4`}>
              <div className="flex justify-between items-center flex-wrap gap-2 border-b border-gray-200 pb-3">
                <h3 className={`${tClass.subtitle} ${textContrastClass}`}>
                  📋 {tr.remoteShoppingList} (Sipho's Care List)
                </h3>
                <span className="text-sm bg-violet-200 text-violet-800 px-3 py-1 rounded-full font-bold">
                  Last updated remotely: Live
                </span>
              </div>

              {sharedListItems.length === 0 ? (
                <div className="p-6 text-center text-lg font-bold text-gray-500">
                  Sipho hasn't added any items to your list today.
                </div>
              ) : (
                <div className="space-y-3">
                  {sharedListItems.map((item, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-zinc-200 flex justify-between items-center">
                      <div>
                        <p className="text-lg font-bold text-zinc-950">{item.name}</p>
                        <p className="text-sm text-zinc-500 font-bold">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-emerald-800">Qty: {item.quantity}</p>
                        <p className="text-sm text-zinc-500 font-bold">R {Number(item.price).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}

                  <button
                    id="helper-add-all"
                    onClick={pullFamilyListToCart}
                    className="w-full py-5 bg-violet-700 hover:bg-violet-800 text-white font-black text-2xl rounded-2xl shadow-lg flex items-center justify-center gap-3 mt-4"
                  >
                    <Plus className="w-7 h-7" />
                    <span>🛒 Add Sipho's List to My Basket Now!</span>
                  </button>
                </div>
              )}
            </div>

            {/* SIMULATE HELPER MAKING A REMOTE UPDATE BUTTON */}
            <div className="p-6 bg-zinc-50 border-2 border-gray-300 rounded-[28px] text-center space-y-3">
              <h4 className="text-xl font-bold text-zinc-900">💻 Test Remote helper scenario</h4>
              <p className="text-base text-zinc-600">Simulate Sipho adding white bread, milk, and camphor cream to the remote database from his home:</p>
              
              <button
                id="helper-test-populate"
                onClick={async () => {
                  playActionFeedback("Simulating Sipho remote edit. Uhlu lomndeni lulungiswe kude.");
                  setHelperSyncStatus("syncing");
                  
                  // Seed custom family list with classic items
                  const testItems = [
                    { id: "prod-bread-white", name: "Albany Superior White Bread 700g", category: "Bread", quantity: 2, price: 18.99 },
                    { id: "prod-milk-2l", name: "Clover Fresh Full Cream Milk 2L", category: "Dairy", quantity: 1, price: 34.99 },
                    { id: "prod-camphor", name: "Ingram's Camphor Cream Original 500g", category: "Toiletries", quantity: 1, price: 54.99 }
                  ];

                  const res = await fetch("/api/family-helper/default", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      elderName: "Gogo Mary Zuma",
                      helperName: "Sipho Zuma",
                      items: testItems
                    })
                  });

                  if (res.ok) {
                    setHelperSyncStatus("success");
                    showAlert("Sipho updated your list from his phone! 📲", "success");
                  }
                }}
                className="px-6 py-3 bg-zinc-900 hover:bg-black text-white font-black text-lg rounded-xl inline-flex items-center gap-2"
              >
                <span>📲 Simulate Sipho updating Gogo's list</span>
              </button>
            </div>

          </div>
        )}

        {/* ----------------- SCREEN: STORE LOCATOR AND CALL TO ORDER ----------------- */}
        {currentScreen === "store-locator" && (
          <div id="locator-screen" className="space-y-6">
            
            {/* Header Navigator */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="locator-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                {tr.callToOrder}
              </h2>
            </div>

            {/* Simulated SPAR Finder List */}
            <div className="space-y-4">
              <p className={`${tClass.subtitle} ${textContrastClass}`}>
                📞 Select a Participating SPAR to Call and Place Your Order by Phone:
              </p>

              <div className="space-y-4">
                {SPAR_STORES.map(store => (
                  <div 
                    key={store.id} 
                    id={`store-tile-${store.id}`}
                    className={`p-6 rounded-[28px] ${cardThemeClass} flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                      nearestStore.id === store.id ? "ring-4 ring-emerald-500 scale-[1.01]" : ""
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-2xl font-black text-emerald-950">{store.name}</h3>
                        {nearestStore.id === store.id && (
                          <span className="bg-emerald-600 text-white font-bold text-xs px-2.5 py-1 rounded-full uppercase">Nearest Store</span>
                        )}
                      </div>
                      <p className="text-lg text-zinc-600 font-bold">{store.address}</p>
                      <div className="flex items-center gap-3 text-emerald-800 text-base font-bold">
                        <span>📍 Distance: {store.distance}</span>
                        <span>•</span>
                        <span>📞 Phone: {store.phone}</span>
                      </div>
                    </div>

                    <div className="w-full md:w-auto shrink-0">
                      {/* GIANT TELEPHONE BUTTON TARGET */}
                      <a 
                        id={`call-dial-${store.id}`}
                        href={`tel:${store.phone}`}
                        onClick={() => {
                          playActionFeedback(`Dialling ${store.name} now.`, `Sifona esitolo ${store.name} khona manje.`);
                          showAlert(`Calling SPAR Store at ${store.phone}!`);
                        }}
                        className="w-full md:w-auto py-5 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-2xl rounded-2xl flex items-center justify-center gap-3 shadow-md h-[65px]"
                      >
                        <PhoneCall className="w-7 h-7" />
                        <span>{lang === "en" ? "CALL STORE / FONA" : "FONA ESITOLO"}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ----------------- SCREEN: SHOPPING CART & CHECKOUT ----------------- */}
        {currentScreen === "cart" && (
          <div id="cart-screen" className="space-y-6 animate-fade-in">
            
            {/* Header Navigation */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <button 
                id="cart-back-home"
                onClick={() => { playActionFeedback("Going back home", "Buyela ekhaya"); setCurrentScreen("home"); }}
                className="px-6 py-4 bg-zinc-700 hover:bg-zinc-800 text-white font-black text-xl rounded-2xl flex items-center gap-3"
              >
                {tr.backHome}
              </button>

              <h2 className={`${tClass.title} ${textContrastClass}`}>
                🛒 {tr.cart}
              </h2>

              <button 
                id="cart-back-browse"
                onClick={() => { playActionFeedback("Going back to groceries list", "Buyela emikhiqizweni"); setCurrentScreen("browse"); }}
                className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl rounded-2xl flex items-center gap-2"
              >
                + Add More Groceries
              </button>
            </div>

            {checkoutStep === "cart" && (
              <div className="space-y-6">
                
                {cart.length === 0 ? (
                  <div className={`p-12 text-center rounded-[32px] ${cardThemeClass} space-y-4`}>
                    <ShoppingCart className="w-24 h-24 text-gray-400 mx-auto" />
                    <h3 className="text-3xl font-black text-zinc-900">Your basket is currently empty, Gogo!</h3>
                    <p className="text-xl text-gray-500">Go back and select some milk, bread, potatoes, or fresh produce.</p>
                    <button
                      id="cart-empty-browse"
                      onClick={() => { playActionFeedback("Opening groceries catalog"); setCurrentScreen("browse"); }}
                      className="px-8 py-5 bg-emerald-600 text-white text-xl font-black rounded-2xl inline-flex items-center gap-2"
                    >
                      🛒 Start Shopping / Thenga Ukudla
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Cart Items List */}
                    <div className="space-y-4">
                      {cart.map(item => (
                        <div 
                          key={item.product.id} 
                          id={`cart-item-row-${item.product.id}`}
                          className={`p-5 rounded-[28px] ${cardThemeClass} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}
                        >
                          <div className="flex items-center gap-4">
                            <img 
                              src={item.product.image} 
                              alt={item.product.name[lang]} 
                              className="w-20 h-20 object-cover rounded-xl border border-gray-300"
                            />
                            <div>
                              <h4 className="text-xl font-black text-zinc-950">{item.product.name[lang]}</h4>
                              <p className="text-base text-gray-500 font-bold">R {item.product.price.toFixed(2)} each</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                            
                            {/* Quantity buttons */}
                            <div className="flex items-center gap-3">
                              <button
                                id={`cart-row-minus-${item.product.id}`}
                                onClick={() => updateQuantity(item.product.id, -1)}
                                className="w-12 h-12 bg-white text-emerald-950 border border-gray-300 rounded-xl flex items-center justify-center font-black text-2xl shadow-sm"
                              >
                                <Minus className="w-5 h-5" />
                              </button>
                              <span className="text-2xl font-black text-zinc-950 px-2">{item.quantity}</span>
                              <button
                                id={`cart-row-plus-${item.product.id}`}
                                onClick={() => updateQuantity(item.product.id, 1)}
                                className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-black text-2xl shadow-sm"
                              >
                                <Plus className="w-5 h-5" />
                              </button>
                            </div>

                            {/* Total Line */}
                            <div className="text-right shrink-0">
                              <p className="text-2xl font-black text-emerald-800">
                                R {(item.product.price * item.quantity).toFixed(2)}
                              </p>
                              <button 
                                id={`cart-row-remove-${item.product.id}`}
                                onClick={() => {
                                  playActionFeedback("Removed item");
                                  setCart(prev => prev.filter(i => i.product.id !== item.product.id));
                                }}
                                className="text-red-500 font-bold hover:underline text-sm uppercase tracking-wider"
                              >
                                Remove
                              </button>
                            </div>

                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Clear cart option */}
                    <div className="flex justify-end">
                      <button 
                        id="cart-clear-all"
                        onClick={clearCart}
                        className="px-6 py-3 border-2 border-red-500 text-red-500 hover:bg-red-50 font-black rounded-xl text-lg flex items-center gap-2"
                      >
                        <Trash2 className="w-5 h-5" />
                        <span>Clear Whole Basket</span>
                      </button>
                    </div>

                    {/* Total summary */}
                    <div className={`p-6 rounded-[28px] ${cardThemeClass} space-y-4 text-right`}>
                      <p className="text-xl font-bold text-gray-500 uppercase tracking-widest">{tr.total}:</p>
                      <h3 className="text-5xl font-black text-emerald-950">
                        R {cart.reduce((acc, i) => acc + (i.product.price * i.quantity), 0).toFixed(2)}
                      </h3>
                      
                      <button
                        id="cart-proceed-checkout"
                        onClick={() => {
                          playActionFeedback("Proceeding to delivery and payment selection.", "Siya esitebhisini sokugcina sokukhokha.");
                          setCheckoutStep("details");
                        }}
                        className="w-full sm:w-auto py-5 px-10 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-2xl rounded-2xl shadow-lg flex items-center justify-center gap-3 ml-auto mt-4"
                      >
                        <span>{tr.checkout} ➔</span>
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

            {checkoutStep === "details" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Delivery details form */}
                <div className={`p-6 rounded-[32px] ${cardThemeClass} space-y-6`}>
                  <h3 className="text-3xl font-black text-zinc-950 border-b border-gray-200 pb-3">
                    📍 {lang === "en" ? "Where should we deliver?" : "Silethephi ukudla?"}
                  </h3>

                  {/* Delivery Type Toggle */}
                  <div className="space-y-3">
                    <p className="text-lg font-bold text-gray-700">Choose Option:</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <button
                        id="delivery-opt-home"
                        type="button"
                        onClick={() => { playActionFeedback("Delivery to house"); setDeliveryType("delivery"); }}
                        className={`p-4 font-black rounded-xl border-3 text-lg flex flex-col items-center justify-center text-center ${
                          deliveryType === "delivery" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span>🚙</span>
                        <span className="mt-1 leading-none text-base">{tr.delivery}</span>
                      </button>

                      <button
                        id="delivery-opt-collect"
                        type="button"
                        onClick={() => { playActionFeedback("Collect at store"); setDeliveryType("collect"); }}
                        className={`p-4 font-black rounded-xl border-3 text-lg flex flex-col items-center justify-center text-center ${
                          deliveryType === "collect" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span>🚶</span>
                        <span className="mt-1 leading-none text-base">{tr.collect}</span>
                      </button>

                      <button
                        id="delivery-opt-call"
                        type="button"
                        onClick={() => { playActionFeedback("Request store call back confirmation"); setDeliveryType("call-confirm"); }}
                        className={`p-4 font-black rounded-xl border-3 text-lg flex flex-col items-center justify-center text-center ${
                          deliveryType === "call-confirm" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span>☎️</span>
                        <span className="mt-1 leading-none text-base">{tr.confirmByCall}</span>
                      </button>
                    </div>
                  </div>

                  {/* Address and phone inputs (Large sizes for Gogo) */}
                  <div className="space-y-4 pt-3">
                    <div>
                      <label className="block text-lg font-black text-zinc-900 mb-1">Gogo's Delivery Address (Home):</label>
                      <textarea
                        id="checkout-address-input"
                        value={customAddress}
                        onChange={(e) => setCustomAddress(e.target.value)}
                        rows={3}
                        className="w-full p-4 rounded-xl border-2 border-gray-300 text-lg bg-white text-black"
                      />
                    </div>

                    <div>
                      <label className="block text-lg font-black text-zinc-900 mb-1">Emergency Contact Phone:</label>
                      <input
                        id="checkout-phone-input"
                        type="text"
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                        className="w-full p-4 rounded-xl border-2 border-gray-300 text-lg bg-white text-black font-mono font-bold"
                      />
                    </div>
                  </div>

                </div>

                {/* Payment Selection and Complete Order */}
                <div className={`p-6 rounded-[32px] ${cardThemeClass} space-y-6 flex flex-col justify-between`}>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-black text-zinc-950 border-b border-gray-200 pb-3">
                      💳 {tr.paymentMethod}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      
                      {/* Cash on delivery */}
                      <button
                        id="pay-opt-cod"
                        onClick={() => { playActionFeedback("Cash on delivery"); setPaymentMethod("cod"); }}
                        className={`p-4 rounded-xl border-3 font-black text-xl flex items-center gap-3 ${
                          paymentMethod === "cod" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span className="text-3xl">💵</span>
                        <span className="text-left">
                          <span className="block leading-tight">{tr.cashOnDelivery}</span>
                          <span className="block text-xs font-bold opacity-80">(No load-shedding worries)</span>
                        </span>
                      </button>

                      {/* SnapScan */}
                      <button
                        id="pay-opt-snap"
                        onClick={() => { playActionFeedback("Pay with SnapScan"); setPaymentMethod("snapscan"); }}
                        className={`p-4 rounded-xl border-3 font-black text-xl flex items-center gap-3 ${
                          paymentMethod === "snapscan" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span className="text-3xl">📱</span>
                        <span>SnapScan</span>
                      </button>

                      {/* Zapper */}
                      <button
                        id="pay-opt-zapper"
                        onClick={() => { playActionFeedback("Pay with Zapper"); setPaymentMethod("zapper"); }}
                        className={`p-4 rounded-xl border-3 font-black text-xl flex items-center gap-3 ${
                          paymentMethod === "zapper" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span className="text-3xl">⚡</span>
                        <span>Zapper SA</span>
                      </button>

                      {/* Card on Delivery */}
                      <button
                        id="pay-opt-card"
                        onClick={() => { playActionFeedback("Swipe card on arrival"); setPaymentMethod("card"); }}
                        className={`p-4 rounded-xl border-3 font-black text-xl flex items-center gap-3 ${
                          paymentMethod === "card" ? "bg-emerald-600 text-white border-emerald-800" : "bg-white border-gray-300 text-zinc-800"
                        }`}
                      >
                        <span className="text-3xl">💳</span>
                        <span>Swipe Card</span>
                      </button>
                    </div>

                    {paymentMethod === "card" && (
                      <div className="mt-4 p-5 rounded-2xl bg-zinc-50 border-2 border-emerald-500/30 space-y-3 text-left">
                        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-sm font-bold flex items-center gap-2">
                          <span>💡</span>
                          <span><strong>Easy Testing Mode:</strong> No credit card validation is performed. You can leave this form empty or type any random numbers to place your order!</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <div>
                            <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider">Card Number (Optional):</label>
                            <input 
                              type="text" 
                              placeholder="4000 1234 5678 9010" 
                              className="w-full p-3 rounded-lg border border-gray-300 text-base font-mono bg-white text-zinc-900"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider">Expiry Date:</label>
                              <input 
                                type="text" 
                                placeholder="MM/YY" 
                                className="w-full p-3 rounded-lg border border-gray-300 text-base font-mono bg-white text-zinc-900"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider">CVV:</label>
                              <input 
                                type="text" 
                                placeholder="000" 
                                className="w-full p-3 rounded-lg border border-gray-300 text-base font-mono bg-white text-zinc-900"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Summary and place order */}
                  <div className="pt-6 border-t border-gray-200 space-y-4">
                    <div className="flex justify-between items-center text-xl font-bold">
                      <span className="text-gray-500">Total Price:</span>
                      <span className="text-3xl font-black text-emerald-800">
                        R {cart.reduce((acc, i) => acc + (i.product.price * i.quantity), 0).toFixed(2)}
                      </span>
                    </div>

                    <button
                      id="cart-submit-order"
                      onClick={submitOrder}
                      className="w-full py-6 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-3xl rounded-[24px] shadow-xl border-4 border-yellow-300 animate-pulse flex items-center justify-center gap-3"
                    >
                      <span>🚀 PLACE ORDER NOW!</span>
                    </button>

                    <button
                      id="cart-back-step-1"
                      onClick={() => setCheckoutStep("cart")}
                      className="w-full py-3 text-gray-500 font-bold text-center underline hover:text-zinc-800"
                    >
                      Go back to editing shopping basket
                    </button>
                  </div>

                </div>
              </div>
            )}

            {checkoutStep === "success" && (
              <div className="p-8 text-center space-y-6 max-w-2xl mx-auto bg-emerald-50 border-4 border-emerald-600 rounded-[40px] shadow-2xl animate-fade-in">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 border-4 border-emerald-600">
                  <Check className="w-14 h-14 stroke-[3]" />
                </div>

                <h3 className="text-4xl font-black text-emerald-950">
                  {tr.orderSuccess}
                </h3>

                <p className="text-2xl font-bold text-zinc-700 leading-relaxed">
                  {tr.orderPlacedDesc}
                </p>

                <div className="p-4 bg-white rounded-2xl border border-emerald-200 space-y-2 text-left">
                  <p className="text-base text-gray-500 font-bold uppercase">Estimated Delivery time:</p>
                  <p className="text-xl font-black text-emerald-950">🕒 Today, within 45 Minutes (Express SPAR delivery)</p>
                  <p className="text-base text-gray-500 font-bold uppercase mt-2">Paying by:</p>
                  <p className="text-lg font-bold text-zinc-800">{paymentMethod.toUpperCase()} (Cash or Scan on arrival)</p>
                </div>

                <button
                  id="checkout-success-home"
                  onClick={() => { playActionFeedback("Going back home"); setCurrentScreen("home"); }}
                  className="px-10 py-5 bg-emerald-600 text-white text-2xl font-black rounded-2xl shadow-md"
                >
                  Back to Easy Home Screen
                </button>
              </div>
            )}

          </div>
        )}

      </main>

      {/* FLOAT FLOATING DENSE 'ASK AI SPAR BUDDY' DIALOG FOR GOGOS */}
      <div className="fixed bottom-2 right-2 z-40">
        {!showChatBuddy ? (
          <button 
            id="chat-buddy-toggle-open"
            onClick={() => {
              playActionFeedback("Opening SPAR Chat Assistant. Unjani Gogo?", "Sivula umsizi ongezansi.");
              setShowChatBuddy(true);
            }}
            className="p-5 bg-[#00703C] text-white rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 border-4 border-yellow-300"
          >
            <Sparkles className="w-8 h-8 text-yellow-300 animate-spin shrink-0" />
            <span className="font-black text-xl uppercase tracking-wider pr-2">💬 Gogo Help</span>
          </button>
        ) : (
          <div className="bg-white text-black w-[92vw] sm:w-[450px] h-[550px] rounded-[32px] shadow-2xl border-4 border-[#00703C] flex flex-col justify-between overflow-hidden animate-slide-up">
            
            {/* Header bar */}
            <div className="bg-[#00703C] text-white p-4 flex justify-between items-center border-b-2 border-emerald-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
                <div>
                  <h4 className="font-black text-lg">EasySPAR Chat Buddy 👵🇿🇦</h4>
                  <p className="text-xs font-bold text-emerald-200">Polite, slow speech & South African helper</p>
                </div>
              </div>
              <button 
                id="chat-buddy-toggle-close"
                onClick={() => {
                  playVibe();
                  setShowChatBuddy(false);
                }}
                className="w-10 h-10 bg-emerald-950 text-white font-black rounded-full text-lg flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Chat conversations */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-zinc-50">
              {chatHistory.map((item, idx) => (
                <div key={idx} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-4 rounded-2xl max-w-[85%] text-lg font-bold shadow-sm ${
                    item.role === "user" 
                      ? "bg-emerald-600 text-white rounded-tr-none" 
                      : "bg-white border border-gray-200 text-gray-900 rounded-tl-none"
                  }`}>
                    {item.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-200 text-zinc-700 p-4 rounded-xl italic font-bold">
                    EasySPAR is thinking...
                  </div>
                </div>
              )}
            </div>

            {/* Chat inputs */}
            <div className="p-3 bg-white border-t-2 border-zinc-200 flex gap-2">
              <input 
                id="chat-buddy-message-input"
                type="text"
                placeholder="Ask me anything: 'Is my white bread in stock?'"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendChatMessage();
                  }
                }}
                className="flex-1 p-4 rounded-xl border-2 border-gray-300 text-lg bg-white text-black"
              />
              <button
                id="chat-buddy-send-btn"
                onClick={sendChatMessage}
                className="p-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>

          </div>
        )}
      </div>

      {/* ----------------- MODAL: EMERGENCY CALL HELP ----------------- */}
      {showEmergencyModal && (
        <div id="emergency-modal" className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4">
          <div className="bg-white text-black max-w-2xl w-full rounded-[40px] p-6 border-8 border-red-600 shadow-2xl space-y-6">
            
            {/* Header */}
            <div className="text-center space-y-2">
              <AlertTriangle className="w-20 h-20 text-red-600 mx-auto animate-bounce" />
              <h3 className="text-4xl font-black text-red-600 uppercase">
                🚨 {tr.emergencyHelp} 🚨
              </h3>
              <p className="text-xl font-bold text-zinc-600">
                {tr.emergencyOptions}
              </p>
            </div>

            {/* Emergency Action Buttons */}
            <div className="space-y-4 pt-2">
              
              {/* Option 1: Call Family Helper Sipho */}
              <a 
                id="emergency-call-helper"
                href={`tel:${familyProfile.helperPhone}`}
                onClick={() => playActionFeedback("Calling your son Sipho now", "Shayela uSipho khona manje.")}
                className="w-full py-5 px-6 bg-violet-700 hover:bg-violet-800 text-white font-black text-2xl rounded-2xl flex items-center justify-between shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">👥</span>
                  <div className="text-left">
                    <span className="block">{tr.callFamily}</span>
                    <span className="block text-sm opacity-80">(Son Sipho Zuma)</span>
                  </div>
                </div>
                <span className="text-lg bg-violet-900 px-3 py-1 rounded-full">{familyProfile.helperPhone}</span>
              </a>

              {/* Option 2: Call Nearest SPAR */}
              <a 
                id="emergency-call-spar"
                href={`tel:${nearestStore.phone}`}
                onClick={() => playActionFeedback(`Calling ${nearestStore.name}`, `Shayela ${nearestStore.name}`)}
                className="w-full py-5 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-2xl rounded-2xl flex items-center justify-between shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🏬</span>
                  <div className="text-left">
                    <span className="block">{tr.callStore}</span>
                    <span className="block text-sm opacity-80">({nearestStore.name})</span>
                  </div>
                </div>
                <span className="text-lg bg-emerald-900 px-3 py-1 rounded-full">{nearestStore.phone}</span>
              </a>

              {/* Option 3: Call Toll-Free Helpline */}
              <a 
                id="emergency-call-helpline"
                href="tel:0800313141"
                onClick={() => playActionFeedback("Calling SPAR customer care helpline", "Shayela ocingweni lokusiza lwakwa SPAR")}
                className="w-full py-5 px-6 bg-blue-700 hover:bg-blue-800 text-white font-black text-2xl rounded-2xl flex items-center justify-between shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">☎️</span>
                  <span className="text-left">{tr.callSupport}</span>
                </div>
                <span className="text-lg bg-blue-900 px-3 py-1 rounded-full">0800 31 31 41</span>
              </a>

              {/* Option 4: Simulated South African Medical Emergency Services */}
              <a 
                id="emergency-call-ambulance"
                href="tel:10177"
                onClick={() => playActionFeedback("Dialing emergency medical rescue 10177", "Fona ucingo lwe-ambulensi")}
                className="w-full py-5 px-6 bg-red-700 hover:bg-red-800 text-white font-black text-2xl rounded-2xl flex items-center justify-between shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🚒</span>
                  <span className="text-left">🚑 National Ambulance Services</span>
                </div>
                <span className="text-lg bg-red-900 px-3 py-1 rounded-full">10177</span>
              </a>

            </div>

            {/* Close modal */}
            <div className="pt-4 text-center">
              <button 
                id="emergency-modal-close"
                onClick={() => {
                  playActionFeedback("Closing emergency screen");
                  setShowEmergencyModal(false);
                }}
                className="px-10 py-4 bg-zinc-900 hover:bg-black text-white font-black text-xl rounded-2xl w-full"
              >
                ✕ Cancel & Close / Vala usizo
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
