import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'deshret-1',
    name: 'Deshret Royal Crown',
    nameAr: 'التاج الأحمر الملكي',
    price: 1450,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    description: 'The signature Deshret (Red Crown) design handcrafted in premium 925 silver. A symbol of authority and heritage.',
    descriptionAr: 'تصميم "دشرت" (التاج الأحمر) المميز، مصنوع يدوياً من الفضة عيار 925. رمز للسلطة والتراث الفرعوني.',
    tags: ['signature', 'bold', 'classic', 'symbolic']
  },
  {
    id: 'deshret-2',
    name: 'Ankh of Eternity',
    nameAr: 'مفتاح الحياة الخالد',
    price: 850,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
    description: 'A sleek, minimalist Ankh symbol ring representing the key of life. Perfect for stacking or daily wear.',
    descriptionAr: 'خاتم بتصميم مفتاح الحياة (عنخ) البسيط والأنيق. مثالي للارتداء اليومي أو تنسيقه مع خواتم أخرى.',
    tags: ['minimalist', 'symbolic', 'everyday', 'slender']
  },
  {
    id: 'deshret-3',
    name: 'Eye of Horus Signet',
    nameAr: 'خاتم عين حورس',
    price: 1800,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=80',
    description: 'A powerful signet ring featuring the Wedjat Eye (Eye of Horus) for protection and good health.',
    descriptionAr: 'خاتم ضخم يحمل عين حورس (ودجات) التي ترمز للحماية والصحة الجيدة.',
    tags: ['signet', 'bold', 'protective', 'classic', 'thick']
  },
  {
    id: 'deshret-4',
    name: 'Lotus Blossom Open Ring',
    nameAr: 'خاتم زهرة اللوتس',
    price: 950,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1598560977344-8d6298c6648d?auto=format&fit=crop&w=800&q=80',
    description: 'Intricate open-shank design inspired by the sacred Lotus flower of the Nile. Adjustable fit.',
    descriptionAr: 'تصميم مفتوح دقيق مستوحى من زهرة اللوتس المقدسة في النيل. مقاس قابل للتعديل.',
    tags: ['feminine', 'nature', 'minimalist', 'open', 'average']
  },
  {
    id: 'deshret-5',
    name: 'Pharaonic Cartouche',
    nameAr: 'الخرطوشة الفرعونية',
    price: 1200,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1603561289423-68f3d3434f94?auto=format&fit=crop&w=800&q=80',
    description: 'Traditional cartouche band with oxidized finish to highlight the hieroglyphic details.',
    descriptionAr: 'دبلة على شكل خرطوشة فرعونية بلمسة مؤكسدة لإبراز تفاصيل الحروف الهيروغليفية.',
    tags: ['classic', 'personalized', 'oxidized', 'unisex', 'average']
  },
  {
    id: 'deshret-6',
    name: 'Scarab Beetle Amulet',
    nameAr: 'تميمة الجعران',
    price: 1100,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1589674728768-fbf01d803f10?auto=format&fit=crop&w=800&q=80',
    description: 'Detailed Scarab beetle centerpiece representing rebirth and transformation.',
    descriptionAr: 'تصميم مفصل للجعران الذي يرمز للبعث والتحول والتجدد.',
    tags: ['vintage', 'detailed', 'symbolic', 'average']
  },
  {
    id: 'deshret-7',
    name: 'Isis Wings Wrap',
    nameAr: 'أجنحة إيزيس',
    price: 1650,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    description: 'Statement ring featuring the protective wings of Goddess Isis wrapping around the finger.',
    descriptionAr: 'خاتم مميز يلتف حول الإصبع بتصميم أجنحة الإلهة إيزيس الحامية.',
    tags: ['statement', 'wrap', 'feminine', 'bohemian', 'thick']
  },
  {
    id: 'deshret-8',
    name: 'Royal Cobra (Uraeus)',
    nameAr: 'الكوبرا الملكية (أوريوس)',
    price: 1350,
    category: 'Ring',
    material: 'Silver 925',
    image: 'https://images.unsplash.com/photo-1615655406736-b37c4fabf923?auto=format&fit=crop&w=800&q=80',
    description: 'A fierce cobra design symbolizing sovereignty and divine authority.',
    descriptionAr: 'تصميم قوي للكوبرا الملكية يرمز للسيادة والسلطة الإلهية.',
    tags: ['edgy', 'bold', 'symbolic', 'snake', 'slender']
  }
];

export const ONBOARDING_STEPS = {
  en: [
    {
      title: "Scan Your Hand",
      desc: "Place your hand on a flat surface. Our AI will detect your skin tone and finger shape."
    },
    {
      title: "Get Fitted",
      desc: "We estimate your ring size instantly using computer vision."
    },
    {
      title: "Try in AR",
      desc: "See how the ring looks on your hand before you buy."
    }
  ],
  ar: [
    {
      title: "صور إيدك",
      desc: "حط إيدك على سطح مستوي. الذكاء الاصطناعي هيحلل لون البشرة وشكل الصوابع."
    },
    {
      title: "اعرف مقاسك",
      desc: "هنقولك مقاس الخاتم المناسب ليك في ثواني بدقة عالية."
    },
    {
      title: "جرب الخاتم",
      desc: "شوف الخاتم على إيدك بتقنية الواقع المعزز قبل ما تشتري."
    }
  ]
};