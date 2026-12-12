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
      raw: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
      enhanced:
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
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
      raw: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
      enhanced:
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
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
    careNote: 'Hand wash gently; slight glaze crackle is natural to quartz stoneware.',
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
      raw: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
      enhanced:
        'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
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
      raw: 'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=80',
      enhanced:
        'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=80',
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
  },
];
