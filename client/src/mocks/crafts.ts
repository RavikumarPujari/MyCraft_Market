import { mockRegions } from '@/mocks/regions';
import type { Craft } from '@/types/domain';

export const mockCrafts: Craft[] = [
  {
    id: 'craft-lacquer',
    slug: 'channapatna-wooden-craft',
    isGiTagged: true,
    giRegistryRef: 'GI-50',
    regionId: mockRegions[0].id,
    region: mockRegions[0],
    lang: 'en',
    name: 'Channapatna Lacquerware',
    traditionTag: 'Woodcraft & Natural Lac',
    story:
      'Turned on hand lathes from seasoned Wrightia tinctoria wood and sealed with vegetable-dyed natural lac.',
    heroImage:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
    translations: {
      en: {
        name: 'Channapatna Lacquerware',
        story:
          'Turned on hand lathes from seasoned Wrightia tinctoria wood and sealed with vegetable-dyed natural lac.',
      },
      hi: {
        name: 'चन्नपटना लाख शिल्प',
        story:
          'हाथ की खराद पर दूधिया लकड़ी को गढ़कर प्राकृतिक वनस्पति रंग और लाख से चमकाया गया पारंपरिक शिल्प।',
      },
    },
  },
  {
    id: 'craft-blue-pottery',
    slug: 'jaipur-blue-pottery',
    isGiTagged: true,
    giRegistryRef: 'GI-144',
    regionId: mockRegions[1].id,
    region: mockRegions[1],
    lang: 'en',
    name: 'Jaipur Blue Pottery',
    traditionTag: 'Quartz Stoneware & Cobalt',
    story:
      'Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass frit, and multani mitti.',
    heroImage:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
    translations: {
      en: {
        name: 'Jaipur Blue Pottery',
        story:
          'Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass frit, and multani mitti.',
      },
      hi: {
        name: 'जयपुर ब्लू पॉटरी',
        story:
          'बिना मिट्टी के क्वार्ट्ज पत्थर, मुल्तानी मिट्टी और खनिज कोबाल्ट रंगों से बनी पारंपरिक सिरेमिक कला।',
      },
    },
  },
  {
    id: 'craft-ajrakh',
    slug: 'kutch-ajrakh-block-print',
    isGiTagged: false,
    giRegistryRef: null,
    regionId: mockRegions[2].id,
    region: mockRegions[2],
    lang: 'en',
    name: 'Kutch Ajrakh Block Print',
    traditionTag: 'Resist Dyeing & Handloom',
    story:
      'Hand-carved teakwood blocks stamped in natural indigo, madder root, and iron-jaggery mordants along desert riverbanks.',
    heroImage:
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
    translations: {
      en: {
        name: 'Kutch Ajrakh Block Print',
        story:
          'Hand-carved teakwood blocks stamped in natural indigo, madder root, and iron-jaggery mordants along desert riverbanks.',
      },
      hi: {
        name: 'कच्छ अजरख ब्लॉक प्रिंट',
        story: 'सागौन के हाथ से तराशे ठप्पों और प्राकृतिक नील व मजीठ रंगों से 16 चरणों में रंगा वस्त्र शिल्प।',
      },
    },
  },
  {
    id: 'craft-bidriware',
    slug: 'bidar-bidriware-inlay',
    isGiTagged: true,
    giRegistryRef: 'GI-28',
    regionId: mockRegions[3].id,
    region: mockRegions[3],
    lang: 'en',
    name: 'Bidriware Metal Inlay',
    traditionTag: 'Silver Inlay & Metalwork',
    story:
      'Zinc-copper alloy vessels engraved freehand, inlaid with pure silver wire, and blackened with Bidar fort soil.',
    heroImage:
      'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=900&q=80',
    translations: {
      en: {
        name: 'Bidriware Metal Inlay',
        story:
          'Zinc-copper alloy vessels engraved freehand, inlaid with pure silver wire, and blackened with Bidar fort soil.',
      },
      hi: {
        name: 'बीदर की बिदरी धातु कला',
        story:
          'जस्ता-तांबा मिश्रधातु पर शुद्ध चांदी के तार की जड़ाई और बीदर किले की मिट्टी से बनी गहरी काली चमक।',
      },
    },
  },
];
