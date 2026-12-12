import type { Artisan } from '@/types/domain';

export const mockArtisans: Artisan[] = [
  {
    id: 'art-shivananda',
    slug: 'shivananda-acharya',
    name: 'Shivananda Acharya',
    craftName: 'Channapatna Lacquerware',
    region: 'Channapatna',
    state: 'Karnataka',
    lineageYears: 110,
    generation: 4,
    bio: 'Fourth-generation wood turner working exclusively with turmeric, kumkum, and indigo vegetable dyes on seasoned hale wood.',
    translations: {
      en: {
        craftName: 'Channapatna Lacquerware',
        bio: 'Fourth-generation wood turner working exclusively with turmeric, kumkum, and indigo vegetable dyes on seasoned hale wood.',
      },
      hi: {
        craftName: 'चन्नपटना लाख शिल्प',
        bio: 'चौथी पीढ़ी के खराद कारीगर जो हल्दी, कुमकुम और नील जैसे प्राकृतिक रंगों से लकड़ी के खिलौने व बर्तन बनाते हैं।',
      },
    },
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    workshopImages: [
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
    ],
    verifiedPiecesCount: 142,
    acceptsCommissions: true,
  },
  {
    id: 'art-leela-kumari',
    slug: 'leela-kumari-prajapati',
    name: 'Leela Kumari Prajapati',
    craftName: 'Jaipur Blue Pottery',
    region: 'Jaipur',
    state: 'Rajasthan',
    lineageYears: 85,
    generation: 3,
    bio: 'Leads a women-led studio in Sanganer hand-painting botanical motifs onto lead-free quartz pottery.',
    translations: {
      en: {
        craftName: 'Jaipur Blue Pottery',
        bio: 'Leads a women-led studio in Sanganer hand-painting botanical motifs onto lead-free quartz pottery.',
      },
      hi: {
        craftName: 'जयपुर ब्लू पॉटरी',
        bio: 'सांगानेर में महिला कारीगरों के समूह का नेतृत्व करती हैं और सीसा-रहित क्वार्ट्ज पात्रों पर फूल-पत्तियों की चित्रकारी करती हैं।',
      },
    },
    avatarUrl:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    workshopImages: [
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
    ],
    verifiedPiecesCount: 218,
    acceptsCommissions: true,
  },
  {
    id: 'art-ismail-khatri',
    slug: 'ismail-khatri-dhamadka',
    name: 'Ismail Khatri',
    craftName: 'Kutch Ajrakh Block Print',
    region: 'Bhuj, Kutch',
    state: 'Gujarat',
    lineageYears: 180,
    generation: 6,
    bio: 'Preserves double-sided Ajrakh resist printing using rainwater-harvested dye vats in Ajrakhpur.',
    translations: {
      en: {
        craftName: 'Kutch Ajrakh Block Print',
        bio: 'Preserves double-sided Ajrakh resist printing using rainwater-harvested dye vats in Ajrakhpur.',
      },
      hi: {
        craftName: 'कच्छ अजरख ब्लॉक प्रिंट',
        bio: 'अजरखपुर में वर्षा जल से बने रंग कुंडों के साथ दोनों तरफ अजरख छपाई की पारंपरिक कला को जीवित रखे हुए हैं।',
      },
    },
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    workshopImages: [
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
    ],
    verifiedPiecesCount: 96,
    acceptsCommissions: true,
  },
];
