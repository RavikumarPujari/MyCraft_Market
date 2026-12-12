import { mockArtisans } from '@/mocks/artisans';
import { mockCrafts } from '@/mocks/crafts';
import type { Product } from '@/types/domain';

export const mockProducts: Product[] = [
  {
    id: 'prod-channapatna-tea-set',
    slug: 'channapatna-turmeric-lac-tea-canister',
    status: 'live',
    isGi: true,
    materials: ['Seasoned hale wood', 'Natural shellac', 'Erode turmeric dye'],
    ecoFriendly: true,
    craftingDays: 5,
    customizable: true,
    stock: 24,
    editionSize: 50,
    lang: 'en',
    title: 'Channapatna Turmeric-Lac Tea Canister',
    story:
      'Turned from a single block of seasoned hale wood on a foot-powered lathe and burnished with natural shellac tinted with Erode turmeric.',
    description:
      'Hand-turned airtight loose-leaf tea canister finished in food-safe natural vegetable lac.',
    media: [
      {
        id: 'med-chn-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-chn-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
      },
      {
        id: 'med-chn-2',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 145000,
      artisanPayoutMinor: 98600,
      materialsMinor: 23200,
      packagingMinor: 11600,
      platformFeeMinor: 11600,
      marketReferenceMinor: 175000,
    },
    artisanId: mockArtisans[0].id,
    artisan: mockArtisans[0],
    craftId: mockCrafts[0].id,
    craft: mockCrafts[0],
    categories: [
      {
        id: 'cat-tableware',
        slug: 'tableware',
        kind: 'utility',
        parentId: null,
        lang: 'en',
        name: 'Tableware',
      },
    ],
    passportId: 'CM-CHN-2026-0142',
    createdAt: '2026-12-01T10:00:00.000Z',
    careNote: 'Wipe with a dry cotton cloth; keep away from prolonged soaking.',
    imperfectionNote:
      'Subtle grain rings and warm turmeric-lac tone shifts reflect hand-held lathe burnishing.',
    translations: {
      en: {
        title: 'Channapatna Turmeric-Lac Tea Canister',
        story:
          'Turned from a single block of seasoned hale wood on a foot-powered lathe and burnished with natural shellac tinted with Erode turmeric.',
      },
      hi: {
        title: 'चन्नपटना हल्दी-लाख चाय डिब्बा',
        story:
          'खराद पर एकल दूधिया लकड़ी से गढ़ा गया और इरोड हल्दी मिले प्राकृतिक लाख से पॉलिश किया गया चाय पात्र।',
      },
    },
    voiceNote: {
      languageName: 'Kannada (with English captions)',
      durationSec: 24,
      captions: [
        {
          id: 'cap-1',
          startSec: 0,
          endSec: 8,
          originalText: 'ಈ ಹಾಲೆ ಮರವನ್ನು ನಾವು ನಲವತ್ತು ದಿನ ನೆರಳಿನಲ್ಲಿ ಒಣಗಿಸುತ್ತೇವೆ.',
          translatedText: 'We air-season this hale timber in the shade for forty days.',
        },
        {
          id: 'cap-2',
          startSec: 8,
          endSec: 16,
          originalText: 'ಅರಿಸಿನ ಮತ್ತು ನೈಸರ್ಗಿಕ ಅರಗು ಸೇರಿಸಿ ಕೈಯಿಂದ ಹೊಳಪು ನೀಡುತ್ತೇವೆ.',
          translatedText: 'We blend turmeric with natural lac and burnish it by hand on the lathe.',
        },
        {
          id: 'cap-3',
          startSec: 16,
          endSec: 24,
          originalText: 'ಇದು ಆಹಾರಕ್ಕೆ ಸುರಕ್ಷಿತವಾಗಿದೆ ಮತ್ತು ಯಾವುದೇ ರಾಸಾಯನಿಕ ಬಣ್ಣ ಇಲ್ಲ.',
          translatedText: 'It is food-safe and free from any synthetic chemical lacquer.',
        },
      ],
    },
  },
  {
    id: 'prod-jaipur-cobalt-platter',
    slug: 'sanganer-cobalt-vine-serving-platter',
    status: 'live',
    isGi: true,
    materials: ['Quartz powder', 'Glass frit', 'Multani mitti', 'Cobalt oxide'],
    ecoFriendly: true,
    craftingDays: 9,
    customizable: false,
    stock: 14,
    editionSize: 30,
    lang: 'en',
    title: 'Sanganer Cobalt Vine Serving Platter',
    story:
      'Molded from powdered quartz stone and painted freehand with cobalt oxide brush strokes before a single wood-kiln firing.',
    description: '10-inch lead-free glazed quartzware platter fired once at 850C in Sanganer.',
    media: [
      {
        id: 'med-jai-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-jai-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
      },
      {
        id: 'med-jai-2',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=80',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 225000,
      artisanPayoutMinor: 148500,
      materialsMinor: 40500,
      packagingMinor: 18000,
      platformFeeMinor: 18000,
      marketReferenceMinor: 260000,
    },
    artisanId: mockArtisans[1].id,
    artisan: mockArtisans[1],
    craftId: mockCrafts[1].id,
    craft: mockCrafts[1],
    categories: [
      {
        id: 'cat-tableware',
        slug: 'tableware',
        kind: 'utility',
        parentId: null,
        lang: 'en',
        name: 'Tableware',
      },
    ],
    passportId: 'CM-JAI-2026-0218',
    createdAt: '2026-12-03T10:00:00.000Z',
    careNote: 'Hand wash gently; avoid sudden boiling-to-cold thermal shocks.',
    imperfectionNote:
      'Fine glaze crackle and brushstroke variation are inherent to hand-painted quartz stoneware.',
    translations: {
      en: {
        title: 'Sanganer Cobalt Vine Serving Platter',
        story:
          'Molded from powdered quartz stone and painted freehand with cobalt oxide brush strokes before a single wood-kiln firing.',
      },
      hi: {
        title: 'सांगानेर कोबाल्ट बेल परोसने की थाली',
        story: 'पिसे हुए क्वार्ट्ज पत्थर से ढली और भट्टी में पकाने से पहले कोबाल्ट रंग से हाथ से चित्रित थाली।',
      },
    },
    voiceNote: {
      languageName: 'Hindi (with English captions)',
      durationSec: 21,
      captions: [
        {
          id: 'cap-j1',
          startSec: 0,
          endSec: 7,
          originalText: 'इसमें हम बिल्कुल मिट्टी नहीं मिलाते, सिर्फ पिसा हुआ क्वार्ट्ज पत्थर इस्तेमाल होता है।',
          translatedText: 'We use zero clay here—only finely ground quartz stone and gum.',
        },
        {
          id: 'cap-j2',
          startSec: 7,
          endSec: 14,
          originalText: 'गिलहरी के बालों वाले ब्रश से कोबाल्ट की बेल हाथ से बनाई जाती है।',
          translatedText: 'Each cobalt vine motif is painted freehand with a fine brush.',
        },
        {
          id: 'cap-j3',
          startSec: 14,
          endSec: 21,
          originalText: 'भट्टी की आंच में यह नीला रंग कांच की तरह चमक उठता है।',
          translatedText:
            'Inside the low-fired kiln, the mineral cobalt fuses into a luminous glaze.',
        },
      ],
    },
  },
  {
    id: 'prod-kutch-ajrakh-stole',
    slug: 'ajrakhpur-indigo-madder-mulmul-stole',
    status: 'live',
    isGi: false,
    materials: ['Organic cotton mulmul', 'Natural indigo', 'Madder root', 'Jaggery mordant'],
    ecoFriendly: true,
    craftingDays: 14,
    customizable: true,
    stock: 19,
    editionSize: 40,
    lang: 'en',
    title: 'Ajrakhpur Indigo & Madder Mulmul Stole',
    story:
      'Stamped across sixteen washing, mordanting, and natural-dyeing steps using hand-carved geometric teak blocks.',
    description:
      'Double-sided hand-block printed organic mulmul stole dyed in rainwater indigo vats.',
    media: [
      {
        id: 'med-kut-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-kut-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85',
      },
      {
        id: 'med-kut-2',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 189000,
      artisanPayoutMinor: 130410,
      materialsMinor: 30240,
      packagingMinor: 13230,
      platformFeeMinor: 15120,
      marketReferenceMinor: 220000,
    },
    artisanId: mockArtisans[2].id,
    artisan: mockArtisans[2],
    craftId: mockCrafts[2].id,
    craft: mockCrafts[2],
    categories: [
      {
        id: 'cat-apparel',
        slug: 'apparel-textiles',
        kind: 'utility',
        parentId: null,
        lang: 'en',
        name: 'Apparel & Textiles',
      },
    ],
    passportId: 'CM-KUT-2026-0096',
    createdAt: '2026-12-05T10:00:00.000Z',
    careNote: 'Cold wash separately in mild soap; dry in shade to preserve natural indigo.',
    imperfectionNote:
      'Minor block-alignment overlaps and gentle indigo tonal shifts confirm authentic hand stamping.',
    translations: {
      en: {
        title: 'Ajrakhpur Indigo & Madder Mulmul Stole',
        story:
          'Stamped across sixteen washing, mordanting, and natural-dyeing steps using hand-carved geometric teak blocks.',
      },
      hi: {
        title: 'अजरखपुर नील और मजीठ मलमल दुपट्टा',
        story: 'हाथ से तराशे सागौन के ठप्पों से धुलाई और प्राकृतिक रंगाई के सोलह चरणों में तैयार सूती दुपट्टा।',
      },
    },
    voiceNote: {
      languageName: 'Kutchi / Hindi (with English captions)',
      durationSec: 22,
      captions: [
        {
          id: 'cap-k1',
          startSec: 0,
          endSec: 8,
          originalText: 'अजरख छपाई में कपड़े के दोनों तरफ एक ही नक्शा सागौन के ठप्पे से लगता है।',
          translatedText:
            'In true Ajrakh, both sides of the cloth are registered with carved teak blocks.',
        },
        {
          id: 'cap-k2',
          startSec: 8,
          endSec: 15,
          originalText: 'नील और मजीठ की जड़ से रंगाई में चौदह दिन की धूप और धुलाई लगती है।',
          translatedText:
            'Fermented indigo and madder root dyeing take fourteen days of sun and washing.',
        },
        {
          id: 'cap-k3',
          startSec: 15,
          endSec: 22,
          originalText: 'हर धोने के साथ यह कपड़ा और मुलायम होता जाता है।',
          translatedText: 'With every gentle wash, the hand-printed mulmul becomes softer.',
        },
      ],
    },
  },
  {
    id: 'prod-bidar-silver-vase',
    slug: 'bidar-aftabi-silver-inlay-bud-vase',
    status: 'live',
    isGi: true,
    materials: ['Zinc-copper alloy', 'Pure silver wire', 'Bidar fort mineral earth'],
    ecoFriendly: true,
    craftingDays: 12,
    customizable: true,
    stock: 9,
    editionSize: 20,
    lang: 'en',
    title: 'Bidar Aftabi Silver-Inlay Bud Vase',
    story:
      'Cast in zinc-copper alloy, chased by hand, inlaid with pure silver thread, and washed in mineral-rich Bidar fort earth for its signature matte black patina.',
    description: 'Hand-engraved Bidriware tabletop bud vase inlaid with pure silver Aftabi motifs.',
    media: [
      {
        id: 'med-bid-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-bid-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=85',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 315000,
      artisanPayoutMinor: 204750,
      materialsMinor: 63000,
      packagingMinor: 22050,
      platformFeeMinor: 25200,
      marketReferenceMinor: 360000,
    },
    artisanId: mockArtisans[3].id,
    artisan: mockArtisans[3],
    craftId: mockCrafts[3].id,
    craft: mockCrafts[3],
    categories: [
      {
        id: 'cat-living',
        slug: 'living-room',
        kind: 'utility',
        parentId: null,
        lang: 'en',
        name: 'Living Room',
      },
    ],
    passportId: 'CM-BID-2026-0164',
    createdAt: '2026-12-07T10:00:00.000Z',
    careNote: 'Buff gently with dry flannel; avoid acidic or abrasive metal polishes.',
    imperfectionNote:
      'Tiny chisel marks around silver inlay threads are the signature of hand engraving.',
    translations: {
      en: {
        title: 'Bidar Aftabi Silver-Inlay Bud Vase',
        story:
          'Cast in zinc-copper alloy, chased by hand, inlaid with pure silver thread, and washed in mineral-rich Bidar fort earth for its signature matte black patina.',
      },
      hi: {
        title: 'बीदर आफ़ताबी चांदी जड़ाई फूलदान',
        story:
          'जस्ता-तांबा मिश्रधातु में ढला, शुद्ध चांदी के तार से जड़ा और बीदर किले की खनिज मिट्टी से गहरे काले रंग में निखरा फूलदान।',
      },
    },
    voiceNote: {
      languageName: 'Dakhini / Hindi (with English captions)',
      durationSec: 18,
      captions: [
        {
          id: 'cap-b1',
          startSec: 0,
          endSec: 9,
          originalText: 'चांदी के पतले तार को छेनी से खांचे में बिठाकर हथौड़ी से जड़ा जाता है।',
          translatedText: 'Fine pure-silver wire is hammered cleanly into hand-chiseled grooves.',
        },
        {
          id: 'cap-b2',
          startSec: 9,
          endSec: 18,
          originalText: 'बीदर किले की खास मिट्टी से धोने पर धातु काली और चांदी चमकदार हो जाती है।',
          translatedText:
            'A wash in Bidar fort soil oxidizes the alloy deep black while silver stays bright.',
        },
      ],
    },
  },
  {
    id: 'prod-channapatna-spinning-tops',
    slug: 'channapatna-kumkum-spinning-tops-set',
    status: 'live',
    isGi: true,
    materials: ['Seasoned hale wood', 'Kumkum & indigo vegetable dyes', 'Natural lac'],
    ecoFriendly: true,
    craftingDays: 3,
    customizable: false,
    stock: 40,
    editionSize: 100,
    lang: 'en',
    title: 'Channapatna Kumkum-Dyed Spinning Tops (Set of 4)',
    story:
      'Classic heirloom bhaura tops turned from fast-growing hale timber and lacquered with kumkum, indigo, and marigold pigments.',
    description: 'Child-safe wooden spinning tops finished with vegetable dyes and natural lac.',
    media: [
      {
        id: 'med-top-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-top-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 68000,
      artisanPayoutMinor: 47600,
      materialsMinor: 9520,
      packagingMinor: 5440,
      platformFeeMinor: 5440,
      marketReferenceMinor: 85000,
    },
    artisanId: mockArtisans[0].id,
    artisan: mockArtisans[0],
    craftId: mockCrafts[0].id,
    craft: mockCrafts[0],
    categories: [
      {
        id: 'cat-festive',
        slug: 'festive-gifting',
        kind: 'occasion',
        parentId: null,
        lang: 'en',
        name: 'Festive Gifting',
      },
    ],
    passportId: 'CM-CHN-2026-0149',
    createdAt: '2026-12-08T10:00:00.000Z',
    careNote: 'Wipe with a soft dry cloth; suitable for children ages 3+.',
    imperfectionNote:
      'Slight balance and stripe-width variations come from unassisted hand lathe turning.',
    translations: {
      en: {
        title: 'Channapatna Kumkum-Dyed Spinning Tops (Set of 4)',
        story:
          'Classic heirloom bhaura tops turned from fast-growing hale timber and lacquered with kumkum, indigo, and marigold pigments.',
      },
      hi: {
        title: 'चन्नपटना कुमकुम रंगे लट्टू (4 का सेट)',
        story: 'दूधिया लकड़ी को खराद पर गढ़कर कुमकुम, नील और गेंदे के प्राकृतिक रंगों की लाख से बने पारंपरिक लट्टू।',
      },
    },
  },
  {
    id: 'prod-jaipur-turquoise-coasters',
    slug: 'sanganer-turquoise-lattice-coasters',
    status: 'live',
    isGi: true,
    materials: ['Quartz stoneware', 'Mineral turquoise glaze', 'Cork backing'],
    ecoFriendly: false,
    craftingDays: 6,
    customizable: true,
    stock: 22,
    editionSize: 60,
    lang: 'en',
    title: 'Sanganer Turquoise Lattice Coasters (Set of 4)',
    story:
      'Hand-pressed quartz stoneware coasters finished with mineral turquoise glaze and protective cork backing.',
    description: 'Set of 4 glazed blue-pottery coasters with moisture-resistant cork bases.',
    media: [
      {
        id: 'med-coa-raw',
        kind: 'raw_photo',
        storageKey:
          'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=75',
      },
      {
        id: 'med-coa-ai',
        kind: 'ai_photo',
        storageKey:
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
      },
    ],
    price: {
      currency: 'INR',
      totalMinor: 115000,
      artisanPayoutMinor: 73600,
      materialsMinor: 23000,
      packagingMinor: 9200,
      platformFeeMinor: 9200,
      marketReferenceMinor: 135000,
    },
    artisanId: mockArtisans[1].id,
    artisan: mockArtisans[1],
    craftId: mockCrafts[1].id,
    craft: mockCrafts[1],
    categories: [
      {
        id: 'cat-tableware',
        slug: 'tableware',
        kind: 'utility',
        parentId: null,
        lang: 'en',
        name: 'Tableware',
      },
    ],
    passportId: 'CM-JAI-2026-0225',
    createdAt: '2026-12-09T10:00:00.000Z',
    careNote: 'Wipe clean with a damp sponge; do not soak cork backing.',
    imperfectionNote:
      'Tiny kiln pin marks and hand-painted border thickness differ subtly across each set.',
    translations: {
      en: {
        title: 'Sanganer Turquoise Lattice Coasters (Set of 4)',
        story:
          'Hand-pressed quartz stoneware coasters finished with mineral turquoise glaze and protective cork backing.',
      },
      hi: {
        title: 'सांगानेर फिरोज़ी जाली कोस्टर (4 का सेट)',
        story: 'हाथ से बने क्वार्ट्ज पत्थर के कोस्टर जिन पर खनिज फिरोज़ी चमक और सुरक्षात्मक कॉर्क लगा है।',
      },
    },
  },
];
