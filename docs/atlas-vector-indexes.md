# MongoDB Atlas Vector Search & Security Setup

## 1. Vector Search Indexes

Create these two Vector Search indexes in MongoDB Atlas (Atlas Search -> Create Search Index -> JSON Editor).
Update `numDimensions` if you switch embedding models (default mock/standard dimension: `512` for CLIP/image embeddings, `1536` for text embeddings).

### Index 1: `products_vec` (collection: `products`)
Used for semantic search and comparable-product pricing lookup.

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 1536,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "status"
    },
    {
      "type": "filter",
      "path": "craftId"
    },
    {
      "type": "filter",
      "path": "categoryIds"
    },
    {
      "type": "filter",
      "path": "price.totalMinor"
    }
  ]
}
```

### Index 2: `media_vec` (collection: `mediaEmbeddings`)
Used for image duplicate detection. Image embeddings are stored in `mediaEmbeddings` (`{ productId, mediaId, embedding }`), NOT inside `products.media`.

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 512,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "productId"
    }
  ]
}
```

## 2. Text-Search Fallback

When Atlas Vector Search is unavailable or in local/mock mode, the `products` collection includes a MongoDB text index:

```js
products.createIndex({
  'translations.en.title': 'text',
  'translations.en.description': 'text'
})
```

## 3. Insert-Only Role for `provenanceEvents`

`provenanceEvents` is append-only and hash-chained (`eventHash = sha256(prevHash + payload)`).
1. At the Mongoose layer, `updateOne`, `updateMany`, `findOneAndUpdate`, `replaceOne`, `deleteOne`, `deleteMany`, and `findOneAndDelete` throw an error.
2. In MongoDB Atlas (Database Access -> Custom Roles):
   - Grant the application DB user `readWrite` on all collections **except** `provenanceEvents`, OR create a dedicated custom role / separate DB user (`provenance_writer`) with only `insert` and `find` privileges on `provenanceEvents` (no `update` or `remove`).
