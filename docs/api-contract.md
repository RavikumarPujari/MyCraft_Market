# Craft Marketplace — API Contract

> **Base URL (dev):** `http://localhost:5000`
> **Money format:** Integer minor units (`totalMinor` in paise for `INR`, cents for `USD`), plus `currency`.
> **Supported locales:** `en` (default), `hi`, `kn`, `ta`.

---

## Step 1 — Health & Seed Data Shapes

### `GET /api/health`
Check API server and MongoDB Atlas connection status.

- **Auth:** None
- **Query / Body params:** None
- **Response (`200 OK` when DB connected, `503 Service Unavailable` when degraded):**

```json
{
  "status": "ok",
  "service": "craft-marketplace-api",
  "db": "connected",
  "uptime": 42,
  "timestamp": "2026-12-12T12:45:00.000Z"
}
```

### Error Response Shape (All Endpoints)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": [
      { "path": "query.limit", "message": "Expected number" }
    ]
  }
}
```

---

## Sample Seed Data Shapes (`npm run seed`)

### Region
```json
{
  "_id": "675a...",
  "state": "Rajasthan",
  "cluster": "Jaipur Blue Pottery Cluster",
  "location": {
    "type": "Point",
    "coordinates": [75.7873, 26.9124]
  }
}
```

### Craft
```json
{
  "_id": "675a...",
  "slug": "jaipur-blue-pottery",
  "isGiTagged": true,
  "giRegistryRef": "GI-144",
  "regionId": "675a...",
  "translations": {
    "en": {
      "name": "Jaipur Blue Pottery",
      "story": "Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass, and multani mitti."
    },
    "hi": {
      "name": "जयपुर ब्लू पॉटरी",
      "story": "बिना मिट्टी के क्वार्ट्ज पाउडर, कांच और मुल्तानी मिट्टी से बनी पारंपरिक नीली चमकदार कलाकृतियाँ।"
    }
  }
}
```

### Artisan
```json
{
  "_id": "675a...",
  "userId": "675a...",
  "slug": "ramesh-kumawat",
  "displayName": "Ramesh Kumawat",
  "regionId": "675a...",
  "primaryCraftId": "675a...",
  "generationsPracticed": 4,
  "tools": ["Potter wheel", "Cobalt oxide brush", "Wood-fired kiln"],
  "dailyCapacityUnits": 6,
  "minHourlyRateMinor": 35000,
  "verified": true,
  "portraitKey": "artisans/ramesh-kumawat/portrait.jpg",
  "translations": {
    "en": { "bio": "Fourth-generation Jaipur blue pottery master specializing in lead-free cobalt floral glazes." },
    "hi": { "bio": "जयपुर ब्लू पॉटरी के चौथी पीढ़ी के शिल्पकार, जो बिना सीसे के कोबाल्ट फूलों की कारीगरी में निपुण हैं।" }
  },
  "stats": {
    "verifiedOutput": 142,
    "bulkOrdersFulfilled": 9
  }
}
```

### Product
```json
{
  "_id": "675a...",
  "slug": "jaipur-cobalt-floral-serving-bowl",
  "artisanId": "675a...",
  "craftId": "675a...",
  "categoryIds": ["675a...", "675a..."],
  "status": "live",
  "isGi": true,
  "materials": ["Quartz powder", "Glass frit", "Multani mitti", "Cobalt oxide"],
  "ecoFriendly": true,
  "craftingDays": 5,
  "customizable": true,
  "stock": 18,
  "editionSize": 50,
  "translations": {
    "en": {
      "title": "Cobalt Floral Blue Pottery Serving Bowl",
      "story": "Hand-painted over three days in Sanganer using lead-free turquoise and cobalt mineral glazes.",
      "description": "8-inch glazed quartzware serving bowl fired once at 850C. Ideal for dry snacks or as a dining centerpiece."
    },
    "hi": {
      "title": "कोबाल्ट फ्लोरल ब्लू पॉटरी सर्विंग बाउल",
      "story": "सांगानेर में तीन दिनों तक हाथ से बिना सीसे वाले फ़िरोज़ी और कोबाल्ट रंगों से चित्रित।",
      "description": "8 इंच का ग्लेज़्ड क्वार्ट्जवेयर सर्विंग बाउल, भोजन की मेज़ और उत्सव के उपहार के लिए उपयुक्त।"
    }
  },
  "translationSource": {
    "hi": "human_edited"
  },
  "media": [
    {
      "_id": "675a...",
      "kind": "raw_photo",
      "storageKey": "products/jaipur-cobalt-floral-serving-bowl/raw-1.jpg",
      "sha256": "...",
      "phash": "phash_..."
    },
    {
      "_id": "675a...",
      "kind": "ai_photo",
      "storageKey": "products/jaipur-cobalt-floral-serving-bowl/clean-1.jpg",
      "sha256": "...",
      "phash": "phash_..."
    }
  ],
  "price": {
    "currency": "INR",
    "totalMinor": 145000,
    "artisanPayoutMinor": 101500,
    "materialsMinor": 18000,
    "packagingMinor": 8500,
    "platformFeeMinor": 17000,
    "marketReferenceMinor": 165000
  },
  "passportId": "675a...",
  "createdAt": "2026-12-12T12:45:00.000Z"
}
```
> Note: Image embeddings are stored separately in the `mediaEmbeddings` collection (`{ productId, mediaId, embedding }`), not inside `products.media`.
