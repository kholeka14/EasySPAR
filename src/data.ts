import { Product, SPARStore, TranslationKeys } from "./types";

export const PRODUCTS: Product[] = [
  // Fresh Produce
  {
    id: "prod-potatoes",
    name: {
      en: "SPAR Fresh Potatoes 2kg Bag",
      zu: "Amazambane Amasha Akwa-SPAR 2kg"
    },
    category: "Fresh Produce",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Perfect for roasting, mashing, or making delicious traditional chips.",
      zu: "Ilungele ukosa, ukugaya, noma ukwenza amachips amnandi kakhulu."
    },
    voiceText: {
      en: "SPAR Fresh Potatoes two kilogram bag, priced at thirty-nine rand ninety-nine cents.",
      zu: "Amazambane amasha akwa-SPAR amakhilogremu amabili, abiza amarandi amashumi amathathu nesishiyagalolunye namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },
  {
    id: "prod-oranges",
    name: {
      en: "Outspan Oranges 1.5kg Bag",
      zu: "Amawolintshi Akwa-Outspan 1.5kg"
    },
    category: "Fresh Produce",
    price: 29.99,
    originalPrice: 38.99,
    image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Sweet and juicy local South African oranges, packed with Vitamin C.",
      zu: "Amawolintshi amnandi nanomhluzi waseNingizimu Afrika, agcwele i-Vitamin C."
    },
    voiceText: {
      en: "Outspan Oranges on special for twenty-nine rand ninety-nine cents, down from thirty-eight rand.",
      zu: "Amawolintshi akwa-Outspan athengiswa ngesaphulelo samarandi amashumi amabili nesishiyagalombili namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: true
  },

  // Bread
  {
    id: "prod-bread-white",
    name: {
      en: "Albany Superior White Bread 700g",
      zu: "Isinkwa Esimhlophe Sakwa-Albany 700g"
    },
    category: "Bread",
    price: 18.99,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Soft, freshly sliced white sandwich bread for the whole family.",
      zu: "Isinkwa esimhlophe esithambile esisikiwe somndeni wonke."
    },
    voiceText: {
      en: "Albany Superior White Bread seven hundred grams, priced at eighteen rand ninety-nine cents.",
      zu: "Isinkwa esimhlophe sakwa-Albany, abiza amarandi ayishumi nesishiyagalombili namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },
  {
    id: "prod-rolls",
    name: {
      en: "SPAR Bakery Fresh Hot Dog Rolls 6s",
      zu: "Amaroli Amasha Akwa-SPAR isithupha"
    },
    category: "Bread",
    price: 14.99,
    image: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Soft, golden baked rolls from our in-store SPAR bakery.",
      zu: "Amaroli athambile abhakiwe anombala wegolide avela kubhaka lakwa-SPAR."
    },
    voiceText: {
      en: "SPAR Bakery Fresh Hot Dog Rolls pack of six, priced at fourteen rand ninety-nine cents.",
      zu: "Amaroli amasha akwa-SPAR ayisithupha, abiza amarandi ayishumi nane namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },

  // Dairy
  {
    id: "prod-milk-2l",
    name: {
      en: "Clover Fresh Full Cream Milk 2L",
      zu: "Ubisi Olugcwele Lwakwa-Clover 2L"
    },
    category: "Dairy",
    price: 34.99,
    originalPrice: 39.99,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Fresh, pasteurized full cream milk from South African dairy cows.",
      zu: "Ubisi olusha olugcwele ukhilimu ovela ezinkomeni zaseNingizimu Afrika."
    },
    voiceText: {
      en: "Clover Fresh Full Cream Milk two litres, on special for thirty-four rand ninety-nine cents.",
      zu: "Ubisi olugcwele lwakwa-Clover amalitha amabili, abiza amarandi amashumi amathathu nane namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: true
  },
  {
    id: "prod-amasi",
    name: {
      en: "Clover Amasi Sour Milk 2L",
      zu: "Amasi Wakwa-Clover 2L"
    },
    category: "Dairy",
    price: 32.99,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Traditional rich and creamy cultured sour milk, delicious with phutu.",
      zu: "Amasi endabuko anothile futhi anamanyathela, amnandi uma edliwa nephuthu."
    },
    voiceText: {
      en: "Clover Amasi Sour Milk two litres, priced at thirty-two rand ninety-nine cents.",
      zu: "Amasi lwakwa-Clover amalitha amabili, abiza amarandi amashumi amathathu nambili namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },

  // Meat
  {
    id: "prod-steak",
    name: {
      en: "SPAR Beef Rump Steak 500g",
      zu: "Inyama Yenkomo Rump Steak 500g"
    },
    category: "Meat",
    price: 79.99,
    image: "https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "A-Grade South African beef steak, tender and perfect for a braai.",
      zu: "Inyama yenkomo esezingeni eliphezulu, ethambile futhi elungele ukosa."
    },
    voiceText: {
      en: "SPAR Beef Rump Steak five hundred grams, priced at seventy-nine rand ninety-nine cents.",
      zu: "Inyama yenkomo rump steak akwa-SPAR amagremu amakhulu amahlanu, abiza amarandi amashumi ayisikhombisa nesishiyagalolunye namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },
  {
    id: "prod-chicken",
    name: {
      en: "SPAR Fresh Chicken Mixed Portions 1kg",
      zu: "Izitho Zenkukhu Ezixubile 1kg"
    },
    category: "Meat",
    price: 64.99,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Fresh South African chicken mixed portions (thighs, drumsticks, and wings).",
      zu: "Izitho zenkukhu ezintsha ezixubile zaseNingizimu Afrika (izitshulu, izigubhu namaphiko)."
    },
    voiceText: {
      en: "SPAR Fresh Chicken Mixed Portions one kilogram, priced at sixty-four rand ninety-nine cents.",
      zu: "Inkulukhu ezixubile akwa-SPAR ikhilogremu elilodwa, abiza amarandi amashumi ayisithupha nane namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },

  // Frozen Food
  {
    id: "prod-fishfingers",
    name: {
      en: "Sea Harvest Fish Fingers 400g",
      zu: "Sea Harvest Izinti Zenhlanzana 400g"
    },
    category: "Frozen Food",
    price: 49.99,
    originalPrice: 59.99,
    image: "https://images.unsplash.com/photo-1576186726115-4d51596775d1?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Delicious crispy fish fingers, easy and fast for seniors to prepare.",
      zu: "Izinti zenhlanzi ezishisayo nezinoshukela, ezilula futhi ezisheshayo ukuzilungiselela."
    },
    voiceText: {
      en: "Sea Harvest Fish Fingers on special for forty-nine rand ninety-nine cents.",
      zu: "Izinti zenhlanzi zakwa-Sea Harvest ngesaphulelo samarandi amashumi amane nesishiyagalolunye namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: true
  },

  // Drinks
  {
    id: "prod-coke",
    name: {
      en: "Coca-Cola Original Taste 2L",
      zu: "I-Coca-Cola Oqobo 2L"
    },
    category: "Drinks",
    price: 25.99,
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Cold, bubbly, and classic refreshing cola drink.",
      zu: "Isiphuzo se-cola esimnandi, esibandayo nesivuselelayo."
    },
    voiceText: {
      en: "Coca-Cola Original Taste two litres, priced at twenty-five rand ninety-nine cents.",
      zu: "Coca-Cola amalitha amabili, abiza amarandi amashumi amabili nanhlanu namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },

  // Toiletries (classic Ingram's Camphor Cream!)
  {
    id: "prod-camphor",
    name: {
      en: "Ingram's Camphor Cream Original 500g",
      zu: "Ingram's Camphor Cream Original 500g"
    },
    category: "Toiletries",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Classic South African cream to soothe, nourish, and protect dry skin.",
      zu: "Amafutha we-camphor oqobo okupholisa, ukondla, nokuvikela isikhumba esomile."
    },
    voiceText: {
      en: "Ingrams Camphor Cream Original five hundred grams, priced at fifty-four rand ninety-nine cents.",
      zu: "Ingrams Camphor Cream Original amagremu amakhulu amahlanu, abiza amarandi amashumi amahlanu nane namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  },
  {
    id: "prod-soap",
    name: {
      en: "Sunlight Bath Soap Mild 175g",
      zu: "Sunlight Bath Soap Mild 175g"
    },
    category: "Toiletries",
    price: 12.99,
    image: "https://images.unsplash.com/photo-1607006342411-1014f8ef036a?w=500&auto=format&fit=crop&q=60",
    description: {
      en: "Gentle soap bar with the classic freshness of Sunlight.",
      zu: "Inzipho yokugeza ethambile enobusha bendabuko bama Sunlight."
    },
    voiceText: {
      en: "Sunlight Bath Soap Mild one hundred and seventy-five grams, priced at twelve rand ninety-nine cents.",
      zu: "Sunlight bath soap mild amagremu amakhulu ayisikhombisa nanhlanu, abiza amarandi ayishumi nambili namasenti amashumi ayisishiyagalolunye nesishiyagalolunye."
    },
    isSpecial: false
  }
];

export const SPAR_STORES: SPARStore[] = [
  {
    id: "store-bulwer",
    name: "SPAR Bulwer",
    address: "Main Road, Bulwer, KwaZulu-Natal, 3244",
    phone: "039 833 1033",
    distance: "1.2 km",
    isParticipating: true
  },
  {
    id: "store-sandton",
    name: "SPAR Sandton City",
    address: "Sandton City Mall, Riviera Rd, Sandton, Johannesburg, 2196",
    phone: "011 784 1254",
    distance: "0.8 km",
    isParticipating: true
  },
  {
    id: "store-soweto",
    name: "SPAR Soweto",
    address: "Orlando West Shopping Centre, Soweto, Johannesburg, 1804",
    phone: "011 936 8899",
    distance: "4.2 km",
    isParticipating: true
  },
  {
    id: "store-umhlanga",
    name: "SPAR Umhlanga",
    address: "Umhlanga Centre, 189 Ridge Rd, Umhlanga, Durban, 4319",
    phone: "031 561 2234",
    distance: "12.5 km",
    isParticipating: true
  },
  {
    id: "store-cape",
    name: "SPAR Cape Quarter",
    address: "Cape Quarter Piazza, Somerset Rd, Green Point, Cape Town, 8005",
    phone: "021 421 1148",
    distance: "2.1 km",
    isParticipating: true
  },
  {
    id: "store-mitchells",
    name: "SPAR Mitchells Plain",
    address: "Promenade Mall, AZ Berman Dr, Mitchells Plain, Cape Town, 7785",
    phone: "021 376 4452",
    distance: "6.7 km",
    isParticipating: true
  }
];

export const TRANSLATIONS: Record<"en" | "zu", TranslationKeys> = {
  en: {
    appName: "EasySPAR",
    tagline: "SPAR grocery shopping made very simple and easy for you.",
    orderGroceries: "🛒 Order Groceries",
    callToOrder: "📞 Call to Order",
    repeatOrder: "🔄 Repeat Last Order",
    specials: "🏷️ Weekly SPAR Specials",
    familyHelper: "👥 My Family Helper",
    emergencyHelp: "🚨 EMERGENCY HELP",
    voiceOrder: "🎙️ Order by Speaking",
    voiceOrderDesc: "Simply say what you need! For example: 'I need two white breads, milk, and camphor cream.' We will find them for you.",
    categories: "Find by Category",
    cart: "Shopping Basket",
    checkout: "Finish and Pay",
    addCart: "Add to Basket",
    items: "items",
    total: "Total Cost",
    delivery: "🚙 Deliver to my House",
    collect: "🚶 Collect at SPAR Store",
    confirmByCall: "☎️ Call Store to Confirm",
    paymentMethod: "How would you like to pay?",
    backHome: "⬅️ Go Back Home",
    gogoMode: "Elderly View (Large buttons & read-aloud support)",
    fontSize: "Text Size",
    theme: "High Contrast Mode",
    vibrationText: "🔊 Pressing buttons will vibrate & play a voice guide.",
    emergencyOptions: "Emergency: Who do you want to contact?",
    callFamily: "📞 Call Family (Sipho)",
    callStore: "📞 Call nearest SPAR Store",
    callSupport: "📞 Call Toll-Free Helpline",
    nearestStore: "Your Nearest SPAR Store",
    findingStore: "Finding your location with GPS...",
    tapToSpeak: "TAP HERE TO SPEAK YOUR ORDER",
    speakListening: "Listening... Please say your shopping list.",
    speakPrompt: "Say something like: 'I need two breads and milk'",
    speakSuccess: "Successfully understood! I found these items:",
    speakZuluPrompt: "Kukhulume ngesiZulu noma ngesiNgisi...",
    cashOnDelivery: "Cash on Delivery",
    familyHelperTitle: "Family Remote Helper",
    helperConnected: "Family Member Connected (Sipho is managing your list remotely)",
    remoteShoppingList: "Shopping List from Family Member",
    addToCart: "Add to Basket",
    addedSuccess: "Successfully added to basket!",
    orderSuccess: "🎉 Order Placed Successfully!",
    orderPlacedDesc: "Thank you! We will deliver your groceries shortly. Gogo, we are on our way!",
    viewHistory: "View History"
  },
  zu: {
    appName: "EasySPAR",
    tagline: "Ukuthenga ukudla kwa-SPAR kwenziwe kwaba lula kakhulu kuwe.",
    orderGroceries: "🛒 Oda Ukudla Lapha",
    callToOrder: "📞 Fona U-Ode",
    repeatOrder: "🔄 Phinda Okudlule",
    specials: "🏷️ Izaphulelo ze-SPAR",
    familyHelper: "👥 Umsizi Womndeni Wam",
    emergencyHelp: "🚨 USIZO OLUPHUTHUMAYO",
    voiceOrder: "🎙️ Oda Ngokukhuluma",
    voiceOrderDesc: "Mane usho okudingayo! Isibonelo: 'Ngidinga izinkwa ezimbili ezimhlophe, ubisi, namafutha e-camphor.' Sizokufunela khona.",
    categories: "Funa nge-Category",
    cart: "Ubhaskidi Wakho",
    checkout: "Qedela Khokha",
    addCart: "Faka Ubhaskidi",
    items: "izinto",
    total: "Inani Lilonke",
    delivery: "🚙 Kulethwe endlini yami",
    collect: "🚶 Ngizozilandela kwa-SPAR",
    confirmByCall: "☎️ Fona uqinisekise esitolo",
    paymentMethod: "Ungathanda ukukhokha kanjani?",
    backHome: "⬅️ Buyela Ekhaya",
    gogoMode: "Ukubuka kuka-Gogo (Izinkinobho ezinkulu nezwi elisizayo)",
    fontSize: "Ubukhulu Be-Text",
    theme: "I-High Contrast",
    vibrationText: "🔊 Uma ucindezela izinkinobho kuzodlidliza kukhulume izwi elimnandi.",
    emergencyOptions: "Ophuthumayo: Ubani ofuna ukumfonela?",
    callFamily: "📞 Fona Mndeni (Sipho)",
    callStore: "📞 Fona Esitolo se-SPAR",
    callSupport: "📞 Fona Ocingweni Losizo Lwamahhala",
    nearestStore: "Isitolo se-SPAR Esiseduze Nawe",
    findingStore: "Sithola indawo yakho nge-GPS...",
    tapToSpeak: "THAPHA LAPHA UKUZE UKHULUME ODA YAKHO",
    speakListening: "Silalele... Sicela usho uhlu lwakho lokuthenga.",
    speakPrompt: "Sho okufana nokuthi: 'Ngidinga izinkwa ezimbili nobisi'",
    speakSuccess: "Kufezekiswe kahle! Ngithole lezi zinto:",
    speakZuluPrompt: "Khuluma ngesiZulu noma ngesiNgisi...",
    cashOnDelivery: "Khokha Ngokheshe Ekulethweni",
    familyHelperTitle: "Umsizi Womndeni Kude",
    helperConnected: "Ulungiswe Umndeni (U-Sipho ulungisa uhlu lwakho lokuthenga)",
    remoteShoppingList: "Uhlu oluvela kuMndeni wakho",
    addToCart: "Faka Ubhaskidi",
    addedSuccess: "Kufakwe kahle kubhaskidi!",
    orderSuccess: "🎉 Oda Ithunyelwe Kahle!",
    orderPlacedDesc: "Ngiyabonga kakhulu! Sizoletha ukudla kwakho maduze. Gogo, sesisendleleni!",
    viewHistory: "Buka umlando wakho"
  }
};
