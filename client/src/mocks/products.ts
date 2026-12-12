import type { Product } from '@/types/domain';

export const mockProducts: Product[] = [
  {
    id: 'prod-channapatna-tea-set',
    slug: 'channapatna-turmeric-lac-tea-canister',
    title: 'Channapatna Turmeric-Lac Tea Canister',
    story:
      'Turned from a single block of seasoned hale wood on a foot-powered lathe and burnished with natural shellac tinted with Erode turmeric.',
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
    price: { paise: 145000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-lacquer',
      slug: 'channapatna-lacquerware',
      name: 'Channapatna Lacquerware',
      giRegistered: true,
    },
    region: {
      id: 'reg-channapatna',
      slug: 'channapatna-karnataka',
      name: 'Channapatna',
      state: 'Karnataka',
      coordinates: [77.206, 12.6518],
    },
    artisan: {
      id: 'art-shivananda',
      slug: 'shivananda-acharya',
      name: 'Shivananda Acharya',
      cluster: 'Channapatna Woodcraft Cluster',
      lineageYears: 110,
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
    isGi: true,
    craftingDays: 5,
    ecoFriendly: true,
    customizable: true,
    passportCode: 'CM-CHN-2026-0142',
    careNote: 'Wipe with a dry cotton cloth; keep away from prolonged soaking.',
    imperfectionNote:
      'Subtle grain rings and warm turmeric-lac tone shifts reflect hand-held lathe burnishing.',
    priceSplit: {
      artisanPercent: 68,
      materialsPercent: 16,
      logisticsPercent: 8,
      platformPercent: 8,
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
    title: 'Sanganer Cobalt Vine Serving Platter',
    story:
      'Molded from powdered quartz stone and painted freehand with cobalt oxide brush strokes before a single wood-kiln firing.',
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
    price: { paise: 225000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-blue-pottery',
      slug: 'jaipur-blue-pottery',
      name: 'Jaipur Blue Pottery',
      giRegistered: true,
    },
    region: {
      id: 'reg-jaipur',
      slug: 'jaipur-rajasthan',
      name: 'Jaipur',
      state: 'Rajasthan',
      coordinates: [75.7873, 26.9124],
    },
    artisan: {
      id: 'art-leela-kumari',
      slug: 'leela-kumari-prajapati',
      name: 'Leela Kumari Prajapati',
      cluster: 'Sanganer Pottery Cooperative',
      lineageYears: 85,
      avatarUrl:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    },
    isGi: true,
    craftingDays: 9,
    ecoFriendly: true,
    customizable: false,
    passportCode: 'CM-JAI-2026-0218',
    careNote: 'Hand wash gently; avoid sudden boiling-to-cold thermal shocks.',
    imperfectionNote:
      'Fine glaze crackle and brushstroke variation are inherent to hand-painted quartz stoneware.',
    priceSplit: {
      artisanPercent: 66,
      materialsPercent: 18,
      logisticsPercent: 8,
      platformPercent: 8,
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
    title: 'Ajrakhpur Indigo & Madder Mulmul Stole',
    story:
      'Stamped across sixteen washing, mordanting, and natural-dyeing steps using hand-carved geometric teak blocks.',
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
    price: { paise: 189000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-ajrakh',
      slug: 'kutch-ajrakh-block-print',
      name: 'Kutch Ajrakh Block Print',
      giRegistered: false,
    },
    region: {
      id: 'reg-kutch',
      slug: 'bhuj-kutch-gujarat',
      name: 'Bhuj, Kutch',
      state: 'Gujarat',
      coordinates: [69.6669, 23.242],
    },
    artisan: {
      id: 'art-ismail-khatri',
      slug: 'ismail-khatri-dhamadka',
      name: 'Ismail Khatri',
      cluster: 'Ajrakhpur Block Print Guild',
      lineageYears: 180,
      avatarUrl:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    },
    isGi: false,
    craftingDays: 14,
    ecoFriendly: true,
    customizable: true,
    passportCode: 'CM-KUT-2026-0096',
    careNote: 'Cold wash separately in mild soap; dry in shade to preserve natural indigo.',
    imperfectionNote:
      'Minor block-alignment overlaps and gentle indigo tonal shifts confirm authentic hand stamping.',
    priceSplit: {
      artisanPercent: 69,
      materialsPercent: 16,
      logisticsPercent: 7,
      platformPercent: 8,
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
    title: 'Bidar Aftabi Silver-Inlay Bud Vase',
    story:
      'Cast in zinc-copper alloy, chased by hand, inlaid with pure silver thread, and washed in mineral-rich Bidar fort earth for its signature matte black patina.',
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
    price: { paise: 315000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-bidriware',
      slug: 'bidar-bidriware-inlay',
      name: 'Bidriware Metal Inlay',
      giRegistered: true,
    },
    region: {
      id: 'reg-bidar',
      slug: 'bidar-karnataka',
      name: 'Bidar',
      state: 'Karnataka',
      coordinates: [77.5199, 17.9104],
    },
    artisan: {
      id: 'art-rashid-qureshi',
      slug: 'rashid-qureshi-bidar',
      name: 'Rashid Qureshi',
      cluster: 'Bidar Fort Bidri Guild',
      lineageYears: 145,
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    },
    isGi: true,
    craftingDays: 12,
    ecoFriendly: true,
    customizable: true,
    passportCode: 'CM-BID-2026-0164',
    careNote: 'Buff gently with dry flannel; avoid acidic or abrasive metal polishes.',
    imperfectionNote:
      'Tiny chisel marks around silver inlay threads are the signature of hand engraving.',
    priceSplit: {
      artisanPercent: 65,
      materialsPercent: 20,
      logisticsPercent: 7,
      platformPercent: 8,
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
    title: 'Channapatna Kumkum-Dyed Spinning Tops (Set of 4)',
    story:
      'Classic heirloom bhaura tops turned from fast-growing hale timber and lacquered with kumkum, indigo, and marigold pigments.',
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
    price: { paise: 68000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-lacquer',
      slug: 'channapatna-lacquerware',
      name: 'Channapatna Lacquerware',
      giRegistered: true,
    },
    region: {
      id: 'reg-channapatna',
      slug: 'channapatna-karnataka',
      name: 'Channapatna',
      state: 'Karnataka',
      coordinates: [77.206, 12.6518],
    },
    artisan: {
      id: 'art-shivananda',
      slug: 'shivananda-acharya',
      name: 'Shivananda Acharya',
      cluster: 'Channapatna Woodcraft Cluster',
      lineageYears: 110,
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
    isGi: true,
    craftingDays: 3,
    ecoFriendly: true,
    customizable: false,
    passportCode: 'CM-CHN-2026-0149',
    careNote: 'Wipe with a soft dry cloth; suitable for children ages 3+.',
    imperfectionNote:
      'Slight balance and stripe-width variations come from unassisted hand lathe turning.',
    priceSplit: {
      artisanPercent: 70,
      materialsPercent: 14,
      logisticsPercent: 8,
      platformPercent: 8,
    },
  },
  {
    id: 'prod-jaipur-turquoise-coasters',
    slug: 'sanganer-turquoise-lattice-coasters',
    title: 'Sanganer Turquoise Lattice Coasters (Set of 4)',
    story:
      'Hand-pressed quartz stoneware coasters finished with mineral turquoise glaze and protective cork backing.',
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
    price: { paise: 115000, currency: 'INR' },
    images: {
      raw: 'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=75',
      enhanced:
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=900&q=80',
      ],
    },
    craft: {
      id: 'craft-blue-pottery',
      slug: 'jaipur-blue-pottery',
      name: 'Jaipur Blue Pottery',
      giRegistered: true,
    },
    region: {
      id: 'reg-jaipur',
      slug: 'jaipur-rajasthan',
      name: 'Jaipur',
      state: 'Rajasthan',
      coordinates: [75.7873, 26.9124],
    },
    artisan: {
      id: 'art-leela-kumari',
      slug: 'leela-kumari-prajapati',
      name: 'Leela Kumari Prajapati',
      cluster: 'Sanganer Pottery Cooperative',
      lineageYears: 85,
      avatarUrl:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    },
    isGi: true,
    craftingDays: 6,
    ecoFriendly: false,
    customizable: true,
    passportCode: 'CM-JAI-2026-0225',
    careNote: 'Wipe clean with a damp sponge; do not soak cork backing.',
    imperfectionNote:
      'Tiny kiln pin marks and hand-painted border thickness differ subtly across each set.',
    priceSplit: {
      artisanPercent: 64,
      materialsPercent: 20,
      logisticsPercent: 8,
      platformPercent: 8,
    },
  },
];
