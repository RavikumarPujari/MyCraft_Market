import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { logger } from '../config/logger';
import {
  Artisan,
  Category,
  Craft,
  ImpactSnapshot,
  MediaEmbedding,
  Passport,
  PriceSuggestion,
  Product,
  ProvenanceEvent,
  Region,
  User,
} from '../models';
import { encryptField, hmacSha256, normalizePhoneE164 } from '../utils/crypto';
import { sha256Hex, stableStringify } from '../utils/hash';

function deterministicMockEmbedding(seedStr: string, dim: number): number[] {
  const vec: number[] = [];
  let hash = sha256Hex(seedStr);
  for (let i = 0; i < dim; i++) {
    if (i > 0 && i % 16 === 0) {
      hash = sha256Hex(hash + i.toString());
    }
    const hexSlice = hash.slice((i % 16) * 2, (i % 16) * 2 + 2);
    const val = (parseInt(hexSlice, 16) / 255) * 2 - 1;
    vec.push(Number(val.toFixed(6)));
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

async function seed(): Promise<void> {
  await connectDB();

  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    // Ensure existing seeded users have encrypted phones, phoneHash, and admin user exists
    const existingUsers = await User.find();
    for (const u of existingUsers) {
      if (!u.phoneHash && u.phone) {
        const e164 = normalizePhoneE164(u.phone);
        u.phoneHash = hmacSha256(e164);
        u.phone = encryptField(e164);
        await u.save();
      }
    }
    const adminE164 = normalizePhoneE164(env.ADMIN_SEED_PHONE);
    const adminHash = hmacSha256(adminE164);
    await User.findOneAndUpdate(
      { phoneHash: adminHash },
      {
        $setOnInsert: {
          phone: encryptField(adminE164),
          phoneHash: adminHash,
          email: 'admin@craftmarket.in',
          preferredLanguage: 'en',
          preferredCurrency: 'INR',
        },
        $set: { role: 'admin' },
      },
      { upsert: true },
    );
    await Artisan.updateOne({ slug: 'ramesh-kumawat' }, { $set: { verified: true } });

    logger.info(
      { existingProducts },
      'Database already seeded; ensured encrypted phones and admin user',
    );
    await disconnectDB();
    return;
  }

  logger.info('Seeding Craft Marketplace database...');

  // 1. Regions
  const regions = await Region.insertMany([
    {
      state: 'Rajasthan',
      cluster: 'Jaipur Blue Pottery Cluster',
      location: { type: 'Point', coordinates: [75.7873, 26.9124] },
    },
    {
      state: 'Bihar',
      cluster: 'Madhubani Mithila Cluster',
      location: { type: 'Point', coordinates: [86.0717, 26.3484] },
    },
    {
      state: 'Uttar Pradesh',
      cluster: 'Varanasi Handloom Cluster',
      location: { type: 'Point', coordinates: [82.9739, 25.3176] },
    },
    {
      state: 'Karnataka',
      cluster: 'Channapatna Toy Cluster',
      location: { type: 'Point', coordinates: [77.2067, 12.6518] },
    },
  ]);

  const [jaipur, madhubani, varanasi, channapatna] = regions;

  // 2. Crafts
  const crafts = await Craft.insertMany([
    {
      slug: 'jaipur-blue-pottery',
      isGiTagged: true,
      giRegistryRef: 'GI-144',
      regionId: jaipur._id,
      translations: {
        en: {
          name: 'Jaipur Blue Pottery',
          story: 'Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass, and multani mitti.',
        },
        hi: {
          name: 'जयपुर ब्लू पॉटरी',
          story: 'बिना मिट्टी के क्वार्ट्ज पाउडर, कांच और मुल्तानी मिट्टी से बनी पारंपरिक नीली चमकदार कलाकृतियाँ।',
        },
      },
    },
    {
      slug: 'madhubani-painting',
      isGiTagged: true,
      giRegistryRef: 'GI-119',
      regionId: madhubani._id,
      translations: {
        en: {
          name: 'Madhubani Painting',
          story: 'Mithila folk paintings made with natural mineral and plant pigments on handmade paper using bamboo twigs.',
        },
        hi: {
          name: 'मधुबनी चित्रकला',
          story: 'हस्तनिर्मित कागज पर बांस की कूची और प्राकृतिक रंगों से बनी मिथिला की पारंपरिक लोक चित्रकला।',
        },
      },
    },
    {
      slug: 'banarasi-handloom',
      isGiTagged: true,
      giRegistryRef: 'GI-99',
      regionId: varanasi._id,
      translations: {
        en: {
          name: 'Banarasi Handloom Silk',
          story: 'Handwoven mulberry silk textiles featuring intricate zari brocade motifs woven on traditional pit looms.',
        },
        hi: {
          name: 'बनारसी हथकरघा रेशम',
          story: 'पारंपरिक पिट लूम पर बारीक ज़री ब्रोकेड के साथ हाथ से बुना शुद्ध रेशमी वस्त्र।',
        },
      },
    },
    {
      slug: 'channapatna-wooden-craft',
      isGiTagged: true,
      giRegistryRef: 'GI-50',
      regionId: channapatna._id,
      translations: {
        en: {
          name: 'Channapatna Lacquerware',
          story: 'Turned ivory-wood toys and home accents finished with non-toxic vegetable dyes and natural lac.',
        },
        hi: {
          name: 'चन्नपटना लाख की लकड़ी की कला',
          story: 'प्राकृतिक लाख और वनस्पति रंगों से तैयार सुरक्षित और रंगीन लकड़ी के खिलौने व सजावटी सामान।',
        },
      },
    },
  ]);

  const [bluePottery, madhubaniCraft, banarasiCraft, channapatnaCraft] = crafts;

  // 3. Categories
  const categories = await Category.insertMany([
    {
      slug: 'tableware',
      kind: 'utility',
      translations: { en: { name: 'Tableware' }, hi: { name: 'टेबलवेयर' } },
    },
    {
      slug: 'wall-art',
      kind: 'room',
      translations: { en: { name: 'Wall Art' }, hi: { name: 'दीवार सजावट' } },
    },
    {
      slug: 'apparel-textiles',
      kind: 'utility',
      translations: { en: { name: 'Apparel & Textiles' }, hi: { name: 'वस्त्र एवं हथकरघा' } },
    },
    {
      slug: 'living-room',
      kind: 'room',
      translations: { en: { name: 'Living Room' }, hi: { name: 'बैठक कक्ष' } },
    },
    {
      slug: 'festive-gifting',
      kind: 'occasion',
      translations: { en: { name: 'Festive Gifting' }, hi: { name: 'त्योहारी उपहार' } },
    },
    {
      slug: 'corporate-gifting',
      kind: 'occasion',
      translations: { en: { name: 'Corporate Gifting' }, hi: { name: 'कॉर्पोरेट उपहार' } },
    },
  ]);

  const [catTableware, catWallArt, catTextiles, catLivingRoom, catFestive, catCorporate] = categories;

  // 4. Users (4 artisans + 1 buyer + 1 admin with field-encrypted phones)
  const makeUserDoc = (
    rawPhone: string,
    email: string,
    role: 'buyer' | 'artisan' | 'admin',
    preferredLanguage: 'en' | 'hi' | 'kn' | 'ta',
  ) => {
    const e164 = normalizePhoneE164(rawPhone);
    return {
      phone: encryptField(e164),
      phoneHash: hmacSha256(e164),
      email,
      role,
      preferredLanguage,
      preferredCurrency: 'INR',
    };
  };

  const users = await User.insertMany([
    makeUserDoc('+919829000001', 'ramesh.pottery@example.in', 'artisan', 'hi'),
    makeUserDoc('+919431000002', 'sita.mithila@example.in', 'artisan', 'hi'),
    makeUserDoc('+919415000003', 'iqbal.weaver@example.in', 'artisan', 'hi'),
    makeUserDoc('+919845000004', 'lakshmi.channapatna@example.in', 'artisan', 'kn'),
    makeUserDoc('+919811000010', 'buyer.demo@example.in', 'buyer', 'en'),
    makeUserDoc(env.ADMIN_SEED_PHONE, 'admin@craftmarket.in', 'admin', 'en'),
  ]);

  // 5. Artisans
  const artisans = await Artisan.insertMany([
    {
      userId: users[0]._id,
      slug: 'ramesh-kumawat',
      displayName: 'Ramesh Kumawat',
      regionId: jaipur._id,
      primaryCraftId: bluePottery._id,
      generationsPracticed: 4,
      tools: ['Potter wheel', 'Cobalt oxide brush', 'Wood-fired kiln'],
      dailyCapacityUnits: 6,
      minHourlyRateMinor: 35000,
      verified: true,
      portraitKey: 'artisans/ramesh-kumawat/portrait.jpg',
      translations: {
        en: { bio: 'Fourth-generation Jaipur blue pottery master specializing in lead-free cobalt floral glazes.' },
        hi: { bio: 'जयपुर ब्लू पॉटरी के चौथी पीढ़ी के शिल्पकार, जो बिना सीसे के कोबाल्ट फूलों की कारीगरी में निपुण हैं।' },
      },
      stats: { verifiedOutput: 142, bulkOrdersFulfilled: 9 },
    },
    {
      userId: users[1]._id,
      slug: 'sita-devi-mithila',
      displayName: 'Sita Devi',
      regionId: madhubani._id,
      primaryCraftId: madhubaniCraft._id,
      generationsPracticed: 3,
      tools: ['Bamboo nib', 'Handmade cotton paper', 'Turmeric & indigo pigments'],
      dailyCapacityUnits: 2,
      minHourlyRateMinor: 40000,
      verified: true,
      portraitKey: 'artisans/sita-devi/portrait.jpg',
      translations: {
        en: { bio: 'Mithila artist painting Kohbar and Tree of Life motifs with natural mineral and plant dyes.' },
        hi: { bio: 'प्राकृतिक खनिज और वनस्पति रंगों से कोहबर तथा जीवन-वृक्ष चित्र बनाने वाली मिथिला कलाकार।' },
      },
      stats: { verifiedOutput: 88, bulkOrdersFulfilled: 4 },
    },
    {
      userId: users[2]._id,
      slug: 'iqbal-ansari',
      displayName: 'Mohd. Iqbal Ansari',
      regionId: varanasi._id,
      primaryCraftId: banarasiCraft._id,
      generationsPracticed: 5,
      tools: ['Traditional pit loom', 'Jacquard punch cards', 'Pure mulberry silk'],
      dailyCapacityUnits: 1,
      minHourlyRateMinor: 50000,
      verified: true,
      portraitKey: 'artisans/iqbal-ansari/portrait.jpg',
      translations: {
        en: { bio: 'Fifth-generation Banarasi weaver crafting kadwa brocade stoles and heirloom sarees.' },
        hi: { bio: 'पांचवीं पीढ़ी के बनारसी बुनकर, जो कड़वा ब्रोकेड स्टोल और विरासत साड़ियां बुनते हैं।' },
      },
      stats: { verifiedOutput: 64, bulkOrdersFulfilled: 3 },
    },
    {
      userId: users[3]._id,
      slug: 'lakshmi-narayana',
      displayName: 'Lakshmi Narayana',
      regionId: channapatna._id,
      primaryCraftId: channapatnaCraft._id,
      generationsPracticed: 3,
      tools: ['Wood turning lathe', 'Screw pine leaf polisher', 'Natural lac'],
      dailyCapacityUnits: 12,
      minHourlyRateMinor: 30000,
      verified: true,
      portraitKey: 'artisans/lakshmi-narayana/portrait.jpg',
      translations: {
        en: { bio: 'Channapatna woodturner creating child-safe lacquered toys and desk organizers from ivory wood.' },
        hi: { bio: 'चन्नपटना के लकड़ी शिल्पकार, जो प्राकृतिक लाख से सुरक्षित खिलौने और डेस्क ऑर्गनाइज़र बनाते हैं।' },
      },
      stats: { verifiedOutput: 210, bulkOrdersFulfilled: 14 },
    },
  ]);

  const [ramesh, sita, iqbal, lakshmi] = artisans;

  // 6. Products (10 products with en + hi translations, price breakdowns, media, passports, provenanceEvents)
  const productSpecs = [
    {
      slug: 'jaipur-cobalt-floral-serving-bowl',
      artisan: ramesh,
      craft: bluePottery,
      categoryIds: [catTableware._id, catFestive._id],
      isGi: true,
      materials: ['Quartz powder', 'Glass frit', 'Multani mitti', 'Cobalt oxide'],
      ecoFriendly: true,
      craftingDays: 5,
      customizable: true,
      stock: 18,
      editionSize: 50,
      en: {
        title: 'Cobalt Floral Blue Pottery Serving Bowl',
        story: 'Hand-painted over three days in Sanganer using lead-free turquoise and cobalt mineral glazes.',
        description: '8-inch glazed quartzware serving bowl fired once at 850C. Ideal for dry snacks or as a dining centerpiece.',
      },
      hi: {
        title: 'कोबाल्ट फ्लोरल ब्लू पॉटरी सर्विंग बाउल',
        story: 'सांगानेर में तीन दिनों तक हाथ से बिना सीसे वाले फ़िरोज़ी और कोबाल्ट रंगों से चित्रित।',
        description: '8 इंच का ग्लेज़्ड क्वार्ट्जवेयर सर्विंग बाउल, भोजन की मेज़ और उत्सव के उपहार के लिए उपयुक्त।',
      },
      price: {
        currency: 'INR',
        totalMinor: 145000,
        artisanPayoutMinor: 101500,
        materialsMinor: 18000,
        packagingMinor: 8500,
        platformFeeMinor: 17000,
        marketReferenceMinor: 165000,
      },
    },
    {
      slug: 'jaipur-turquoise-tea-coasters-set-4',
      artisan: ramesh,
      craft: bluePottery,
      categoryIds: [catTableware._id, catCorporate._id],
      isGi: true,
      materials: ['Quartz powder', 'Natural gum', 'Turquoise glaze'],
      ecoFriendly: true,
      craftingDays: 3,
      customizable: true,
      stock: 40,
      editionSize: 100,
      en: {
        title: 'Turquoise Mughal Motif Coaster Set (Set of 4)',
        story: 'Inspired by Amer Fort frescoes, each coaster is hand-turned and cork-backed.',
        description: 'Set of 4 hand-glazed blue pottery tea coasters in a recycled kraft gift box.',
      },
      hi: {
        title: 'फ़िरोज़ी मुगल मोटिफ कोस्टर सेट (4 का सेट)',
        story: 'आमेर किले की भित्तिचित्र कला से प्रेरित, प्रत्येक कोस्टर हाथ से गढ़ा गया है।',
        description: 'रीसाइकल्ड क्राफ्ट गिफ्ट बॉक्स में 4 हस्तनिर्मित ब्लू पॉटरी कोस्टर का सेट।',
      },
      price: {
        currency: 'INR',
        totalMinor: 89000,
        artisanPayoutMinor: 62000,
        materialsMinor: 11000,
        packagingMinor: 6000,
        platformFeeMinor: 10000,
        marketReferenceMinor: 99000,
      },
    },
    {
      slug: 'jaipur-lotus-table-vase',
      artisan: ramesh,
      craft: bluePottery,
      categoryIds: [catLivingRoom._id, catFestive._id],
      isGi: true,
      materials: ['Quartz', 'Multani mitti', 'Copper oxide'],
      ecoFriendly: true,
      craftingDays: 6,
      customizable: false,
      stock: 10,
      editionSize: 25,
      en: {
        title: 'Hand-Painted Lotus Blue Pottery Vase',
        story: 'Shaped on a wooden mould and painted freehand with delicate lotus petals.',
        description: '10-inch decorative table vase with traditional Jaipur floral border.',
      },
      hi: {
        title: 'हस्त-चित्रित कमल ब्लू पॉटरी फूलदान',
        story: 'लकड़ी के सांचे में ढालकर कमल की पंखुड़ियों की बारीक चित्रकारी से सजाया गया।',
        description: '10 इंच का पारंपरिक जयपुरिया फूलों की बॉर्डर वाला सजावटी फूलदान।',
      },
      price: {
        currency: 'INR',
        totalMinor: 220000,
        artisanPayoutMinor: 154000,
        materialsMinor: 28000,
        packagingMinor: 12000,
        platformFeeMinor: 26000,
        marketReferenceMinor: 250000,
      },
    },
    {
      slug: 'mithila-tree-of-life-painting',
      artisan: sita,
      craft: madhubaniCraft,
      categoryIds: [catWallArt._id, catLivingRoom._id],
      isGi: true,
      materials: ['Handmade cotton paper', 'Turmeric', 'Indigo', 'Lampblack'],
      ecoFriendly: true,
      craftingDays: 7,
      customizable: false,
      stock: 5,
      editionSize: 10,
      en: {
        title: 'Mithila Tree of Life Natural Pigment Painting',
        story: 'Painted with bamboo twigs and cow-dung treated cotton paper using crushed marigold and indigo.',
        description: '16x22 inch unframed authentic Madhubani artwork signed by Sita Devi.',
      },
      hi: {
        title: 'मिथिला जीवन-वृक्ष प्राकृतिक रंग चित्रकला',
        story: 'हस्तनिर्मित सूती कागज पर बांस की कूची और हल्दी व नील के प्राकृतिक रंगों से निर्मित।',
        description: '16x22 इंच की बिना फ्रेम वाली प्रामाणिक मधुबनी कलाकृति।',
      },
      price: {
        currency: 'INR',
        totalMinor: 420000,
        artisanPayoutMinor: 315000,
        materialsMinor: 35000,
        packagingMinor: 20000,
        platformFeeMinor: 50000,
        marketReferenceMinor: 480000,
      },
    },
    {
      slug: 'mithila-sun-peacock-wall-panel',
      artisan: sita,
      craft: madhubaniCraft,
      categoryIds: [catWallArt._id, catFestive._id],
      isGi: true,
      materials: ['Handmade paper', 'Natural ochre', 'Neem gum'],
      ecoFriendly: true,
      craftingDays: 5,
      customizable: true,
      stock: 8,
      editionSize: 20,
      en: {
        title: 'Kachni Sun & Peacock Mithila Panel',
        story: 'Fine line-hatching (Kachni) symbolizing prosperity and harmony in Mithila tradition.',
        description: '12x16 inch natural-dye Madhubani painting on archival handmade paper.',
      },
      hi: {
        title: 'कचनी सूर्य और मोर मिथिला पैनल',
        story: 'मिथिला परंपरा में समृद्धि और सद्भाव के प्रतीक कचनी शैली की बारीक रेखाचित्र कला।',
        description: '12x16 इंच का प्राकृतिक रंगों से बना मधुबनी वॉल पैनल।',
      },
      price: {
        currency: 'INR',
        totalMinor: 280000,
        artisanPayoutMinor: 205000,
        materialsMinor: 25000,
        packagingMinor: 15000,
        platformFeeMinor: 35000,
        marketReferenceMinor: 310000,
      },
    },
    {
      slug: 'banarasi-kadwa-silk-stole-crimson',
      artisan: iqbal,
      craft: banarasiCraft,
      categoryIds: [catTextiles._id, catFestive._id],
      isGi: true,
      materials: ['Pure mulberry silk', 'Tested zari'],
      ecoFriendly: false,
      craftingDays: 9,
      customizable: true,
      stock: 6,
      editionSize: 15,
      en: {
        title: 'Crimson Banarasi Kadwa Zari Silk Stole',
        story: 'Woven on a family pit loom in Madanpura using hand-interlocked kadwa floral motifs.',
        description: '2.1m pure mulberry silk stole with antique gold zari border and hand-knotted tassels.',
      },
      hi: {
        title: 'सिंदूरी बनारसी कड़वा ज़री रेशम स्टोल',
        story: 'मदनपुरा के पारिवारिक पिट लूम पर कड़वा तकनीक से हाथ से बुना गया रेशमी स्टोल।',
        description: '2.1 मीटर शुद्ध मलबरी सिल्क स्टोल, एंटीक गोल्ड ज़री बॉर्डर के साथ।',
      },
      price: {
        currency: 'INR',
        totalMinor: 560000,
        artisanPayoutMinor: 410000,
        materialsMinor: 75000,
        packagingMinor: 15000,
        platformFeeMinor: 60000,
        marketReferenceMinor: 620000,
      },
    },
    {
      slug: 'banarasi-indigo-brocade-cushion-cover',
      artisan: iqbal,
      craft: banarasiCraft,
      categoryIds: [catLivingRoom._id, catTextiles._id],
      isGi: true,
      materials: ['Mulberry silk', 'Cotton backing', 'Zari thread'],
      ecoFriendly: true,
      craftingDays: 4,
      customizable: true,
      stock: 20,
      editionSize: 60,
      en: {
        title: 'Indigo Shikargah Banarasi Cushion Cover',
        story: 'Combines traditional Banarasi brocade weaving with a breathable handloom cotton back.',
        description: '16x16 inch handwoven silk brocade cushion cover with concealed brass zipper.',
      },
      hi: {
        title: 'नील शिकारगाह बनारसी कुशन कवर',
        story: 'पारंपरिक बनारसी ब्रोकेड बुनाई और आरामदायक सूती बैक का सुंदर संगम।',
        description: '16x16 इंच का हाथ से बुना रेशम ब्रोकेड कुशन कवर।',
      },
      price: {
        currency: 'INR',
        totalMinor: 185000,
        artisanPayoutMinor: 132000,
        materialsMinor: 25000,
        packagingMinor: 8000,
        platformFeeMinor: 20000,
        marketReferenceMinor: 210000,
      },
    },
    {
      slug: 'channapatna-nesting-dolls-set',
      artisan: lakshmi,
      craft: channapatnaCraft,
      categoryIds: [catLivingRoom._id, catFestive._id],
      isGi: true,
      materials: ['Wrightia tinctoria (ivory wood)', 'Natural lac', 'Turmeric & kumkum dyes'],
      ecoFriendly: true,
      craftingDays: 3,
      customizable: true,
      stock: 35,
      editionSize: 120,
      en: {
        title: 'Channapatna Natural-Dye Nesting Dolls (Set of 5)',
        story: 'Lathe-turned from seasoned ivory wood and polished with screw pine leaves for a mirror sheen.',
        description: 'Non-toxic, child-safe 5-piece nesting doll set colored exclusively with vegetable dyes.',
      },
      hi: {
        title: 'चन्नपटना प्राकृतिक रंग नेस्टिंग गुड़िया (5 का सेट)',
        story: 'आइवरी लकड़ी को खराद पर गढ़कर केवड़े के पत्तों से चमकाया गया सुरक्षित खिलौना।',
        description: 'वनस्पति रंगों से रंगा हुआ बच्चों के लिए पूरी तरह सुरक्षित 5 गुड़ियों का सेट।',
      },
      price: {
        currency: 'INR',
        totalMinor: 95000,
        artisanPayoutMinor: 68000,
        materialsMinor: 11000,
        packagingMinor: 5000,
        platformFeeMinor: 11000,
        marketReferenceMinor: 110000,
      },
    },
    {
      slug: 'channapatna-desk-pen-organizer',
      artisan: lakshmi,
      craft: channapatnaCraft,
      categoryIds: [catCorporate._id, catTableware._id],
      isGi: true,
      materials: ['Ivory wood', 'Natural lac', 'Indigo dye'],
      ecoFriendly: true,
      craftingDays: 2,
      customizable: true,
      stock: 60,
      editionSize: 200,
      en: {
        title: 'Channapatna Lacquered Desk Organizer',
        story: 'Designed for modern workspaces while preserving centuries-old Karnataka woodturning.',
        description: 'Two-compartment lacquered wood pen & card holder; supports laser-engraved corporate logos.',
      },
      hi: {
        title: 'चन्नपटना लाख डेस्क ऑर्गनाइज़र',
        story: 'कर्नाटक की सदियों पुरानी काष्ठ कला को आधुनिक कार्यस्थल के अनुरूप ढाला गया है।',
        description: 'दो हिस्सों वाला लकड़ी का पेन और कार्ड होल्डर, कॉर्पोरेट ब्रांडिंग के लिए उपयुक्त।',
      },
      price: {
        currency: 'INR',
        totalMinor: 72000,
        artisanPayoutMinor: 51000,
        materialsMinor: 8500,
        packagingMinor: 4500,
        platformFeeMinor: 8000,
        marketReferenceMinor: 85000,
      },
    },
    {
      slug: 'channapatna-wooden-spice-box',
      artisan: lakshmi,
      craft: channapatnaCraft,
      categoryIds: [catTableware._id, catFestive._id],
      isGi: true,
      materials: ['Seasoned ivory wood', 'Beeswax finish', 'Natural lac'],
      ecoFriendly: true,
      craftingDays: 4,
      customizable: true,
      stock: 22,
      editionSize: 80,
      en: {
        title: 'Hand-Turned Wooden Masala Box (7 Cups)',
        story: 'Food-safe beeswax interior with a vibrant lacquered lid turned on a single wood block.',
        description: '7-cup traditional spice box with wooden spoon in a festive cotton pouch.',
      },
      hi: {
        title: 'हस्तनिर्मित लकड़ी का मसाला डिब्बा (7 कटोरी)',
        story: 'खाद्य-सुरक्षित मोम की परत और एक ही लकड़ी के टुकड़े से बने रंगीन ढक्कन के साथ।',
        description: 'लकड़ी के चम्मच और सूती थैले के साथ 7 कटोरी वाला पारंपरिक मसाला बॉक्स।',
      },
      price: {
        currency: 'INR',
        totalMinor: 165000,
        artisanPayoutMinor: 118000,
        materialsMinor: 20000,
        packagingMinor: 8000,
        platformFeeMinor: 19000,
        marketReferenceMinor: 185000,
      },
    },
  ];

  for (let i = 0; i < productSpecs.length; i++) {
    const spec = productSpecs[i];
    const rawKey = `products/${spec.slug}/raw-1.jpg`;
    const aiKey = `products/${spec.slug}/clean-1.jpg`;
    const rawHash = sha256Hex(rawKey);
    const aiHash = sha256Hex(aiKey);

    const product = await Product.create({
      slug: spec.slug,
      artisanId: spec.artisan._id,
      craftId: spec.craft._id,
      categoryIds: spec.categoryIds,
      status: 'live',
      isGi: spec.isGi,
      materials: spec.materials,
      ecoFriendly: spec.ecoFriendly,
      craftingDays: spec.craftingDays,
      customizable: spec.customizable,
      stock: spec.stock,
      editionSize: spec.editionSize,
      translations: {
        en: spec.en,
        hi: spec.hi,
      },
      translationSource: {
        hi: 'human_edited',
      },
      media: [
        {
          kind: 'raw_photo',
          storageKey: rawKey,
          sha256: rawHash,
          phash: `phash_${rawHash.slice(0, 16)}`,
        },
        {
          kind: 'ai_photo',
          storageKey: aiKey,
          sha256: aiHash,
          phash: `phash_${aiHash.slice(0, 16)}`,
        },
      ],
      price: spec.price,
      embedding: deterministicMockEmbedding(`${spec.slug}:text`, 1536),
    });

    const rawMedia = product.media[0];
    if (rawMedia?._id) {
      await MediaEmbedding.create({
        productId: product._id,
        mediaId: rawMedia._id,
        embedding: deterministicMockEmbedding(`${spec.slug}:image`, 512),
      });
    }

    const occurredAt = new Date();
    const publicCode = `CM-${String(2026)}${String(i + 1).padStart(4, '0')}`;
    const contentHash = sha256Hex(
      `${rawHash}:${spec.artisan._id.toString()}:${occurredAt.toISOString()}:${spec.slug}`,
    );

    const passport = await Passport.create({
      publicCode,
      productId: product._id,
      artisanId: spec.artisan._id,
      editionNo: 1,
      contentHash,
      duplicateFlag: 'clear',
    });

    product.passportId = passport._id;
    await product.save();

    const payload = {
      productSlug: spec.slug,
      artisanSlug: spec.artisan.slug,
      editionNo: 1,
      contentHash,
    };
    const prevHash = 'GENESIS';
    const eventHash = sha256Hex(prevHash + stableStringify(payload));

    await ProvenanceEvent.create({
      passportId: passport._id,
      eventType: 'PASSPORT_ISSUED',
      payload,
      prevHash,
      eventHash,
      occurredAt,
    });

    await PriceSuggestion.create({
      productId: product._id,
      lowMinor: Math.round(spec.price.totalMinor * 0.9),
      highMinor: Math.round(spec.price.totalMinor * 1.15),
      rationale: 'Seeded baseline from artisan hourly floor, materials, and cluster market range.',
      chosenMinor: spec.price.totalMinor,
    });
  }

  // 7. Impact snapshot
  await ImpactSnapshot.create({
    snapshotDate: new Date(new Date().toISOString().slice(0, 10)),
    artisansOnboarded: artisans.length,
    giClusters: regions.length,
    avgArtisanMarginPct: 71.5,
  });

  logger.info(
    {
      regions: regions.length,
      crafts: crafts.length,
      categories: categories.length,
      artisans: artisans.length,
      products: productSpecs.length,
    },
    'Seed completed successfully',
  );

  await disconnectDB();
}

seed().catch((err) => {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
});
