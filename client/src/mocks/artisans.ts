import { mockCrafts } from '@/mocks/crafts';
import { mockRegions } from '@/mocks/regions';
import type { Artisan } from '@/types/domain';

export const mockArtisans: Artisan[] = [
  {
    id: 'art-shivananda',
    slug: 'shivananda-acharya',
    displayName: 'Shivananda Acharya',
    regionId: mockRegions[0].id,
    region: mockRegions[0],
    primaryCraftId: mockCrafts[0].id,
    primaryCraft: mockCrafts[0],
    generationsPracticed: 4,
    tools: ['Hand turning lathe', 'Screw pine leaf polisher', 'Natural vegetable lac'],
    dailyCapacityUnits: 12,
    verified: true,
    portraitKey:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    lang: 'en',
    bio: 'Fourth-generation wood turner working exclusively with turmeric, kumkum, and indigo vegetable dyes on seasoned hale wood.',
    stats: { verifiedOutput: 142, bulkOrdersFulfilled: 14 },
    workshopImages: [
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
    ],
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
  },
  {
    id: 'art-leela-kumari',
    slug: 'leela-kumari-prajapati',
    displayName: 'Leela Kumari Prajapati',
    regionId: mockRegions[1].id,
    region: mockRegions[1],
    primaryCraftId: mockCrafts[1].id,
    primaryCraft: mockCrafts[1],
    generationsPracticed: 3,
    tools: ['Potter wheel', 'Cobalt oxide brush', 'Wood-fired kiln'],
    dailyCapacityUnits: 8,
    verified: true,
    portraitKey:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    lang: 'en',
    bio: 'Leads a women-led studio in Sanganer hand-painting botanical motifs onto lead-free quartz pottery.',
    stats: { verifiedOutput: 218, bulkOrdersFulfilled: 11 },
    workshopImages: [
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=80',
    ],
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
  },
  {
    id: 'art-ismail-khatri',
    slug: 'ismail-khatri-dhamadka',
    displayName: 'Ismail Khatri',
    regionId: mockRegions[2].id,
    region: mockRegions[2],
    primaryCraftId: mockCrafts[2].id,
    primaryCraft: mockCrafts[2],
    generationsPracticed: 6,
    tools: ['Carved teakwood blocks', 'Natural indigo vat', 'Madder root mordant'],
    dailyCapacityUnits: 6,
    verified: true,
    portraitKey:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    lang: 'en',
    bio: 'Preserves double-sided Ajrakh resist printing using rainwater-harvested dye vats in Ajrakhpur.',
    stats: { verifiedOutput: 96, bulkOrdersFulfilled: 7 },
    workshopImages: [
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80',
    ],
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
  },
  {
    id: 'art-rashid-qureshi',
    slug: 'rashid-qureshi-bidar',
    displayName: 'Rashid Qureshi',
    regionId: mockRegions[3].id,
    region: mockRegions[3],
    primaryCraftId: mockCrafts[3].id,
    primaryCraft: mockCrafts[3],
    generationsPracticed: 5,
    tools: ['Engraving chisel', 'Pure silver wire', 'Bidar fort oxidizing soil'],
    dailyCapacityUnits: 4,
    verified: true,
    portraitKey:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    lang: 'en',
    bio: 'Fifth-generation Bidri master inlaying fine silver floral scrolls and geometric jaali motifs into blackened zinc-copper alloy.',
    stats: { verifiedOutput: 164, bulkOrdersFulfilled: 9 },
    workshopImages: [
      'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    ],
    translations: {
      en: {
        craftName: 'Bidriware Metal Inlay',
        bio: 'Fifth-generation Bidri master inlaying fine silver floral scrolls and geometric jaali motifs into blackened zinc-copper alloy.',
      },
      hi: {
        craftName: 'बीदर की बिदरी धातु कला',
        bio: 'पांचवीं पीढ़ी के बिदरी शिल्पकार जो काली मिश्रधातु पर महीन चांदी के तार से बेल-बूटे और जाली की जड़ाई करते हैं।',
      },
    },
  },
];
