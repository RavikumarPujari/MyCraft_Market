import type { Craft } from '@/types/domain';

export const mockCrafts: Craft[] = [
  {
    id: 'craft-lacquer',
    slug: 'channapatna-lacquerware',
    name: 'Channapatna Lacquerware',
    traditionTag: 'Natural Lac & Ivory Wood',
    regionName: 'Channapatna, Karnataka',
    summary:
      'Turned on hand lathes from seasoned Wrightia tinctoria wood and sealed with vegetable-dyed natural lac.',
    translations: {
      en: {
        name: 'Channapatna Lacquerware',
        summary:
          'Turned on hand lathes from seasoned Wrightia tinctoria wood and sealed with vegetable-dyed natural lac.',
      },
      hi: {
        name: 'चन्नपटना लाख शिल्प',
        summary:
          'हाथ की खराद पर दूधिया लकड़ी को गढ़कर प्राकृतिक वनस्पति रंग और लाख से चमकाया गया पारंपरिक शिल्प।',
      },
    },
    isGi: true,
    giNumber: 'GI-26-2005',
    heroImage:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'craft-blue-pottery',
    slug: 'jaipur-blue-pottery',
    name: 'Jaipur Blue Pottery',
    traditionTag: 'Quartz Stoneware & Cobalt',
    regionName: 'Jaipur, Rajasthan',
    summary:
      'Low-fired ceramic crafted without clay—using crushed quartz stone, multani mitti, and mineral cobalt pigments.',
    translations: {
      en: {
        name: 'Jaipur Blue Pottery',
        summary:
          'Low-fired ceramic crafted without clay—using crushed quartz stone, multani mitti, and mineral cobalt pigments.',
      },
      hi: {
        name: 'जयपुर ब्लू पॉटरी',
        summary:
          'बिना मिट्टी के क्वार्ट्ज पत्थर, मुल्तानी मिट्टी और खनिज कोबाल्ट रंगों से बनी पारंपरिक सिरेमिक कला।',
      },
    },
    isGi: true,
    giNumber: 'GI-144-2008',
    heroImage:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'craft-ajrakh',
    slug: 'kutch-ajrakh-block-print',
    name: 'Kutch Ajrakh Block Print',
    traditionTag: '16-Stage Resist Dyeing',
    regionName: 'Bhuj, Gujarat',
    summary:
      'Hand-carved teakwood blocks stamped in natural indigo, madder root, and iron-jaggery mordants along desert riverbanks.',
    translations: {
      en: {
        name: 'Kutch Ajrakh Block Print',
        summary:
          'Hand-carved teakwood blocks stamped in natural indigo, madder root, and iron-jaggery mordants along desert riverbanks.',
      },
      hi: {
        name: 'कच्छ अजरख ब्लॉक प्रिंट',
        summary: 'सागौन के हाथ से तराशे ठप्पों और प्राकृतिक नील व मजीठ रंगों से 16 चरणों में रंगा वस्त्र शिल्प।',
      },
    },
    isGi: false,
    heroImage:
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
  },
];
