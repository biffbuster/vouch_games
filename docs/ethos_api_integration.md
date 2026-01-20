# Ethos API Quick Reference

## Base Configuration

**Base URL**: `https://api.ethos.network/api/v2`

**Required Header**: 
```
X-Ethos-Client: repdraft@1.0
```

**Authentication**: Not required for most endpoints (all read operations are public)

---

## User Key Formats

When looking up users, use these formats:

| Format | Example | Description |
|--------|---------|-------------|
| `address:{address}` | `address:0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` | Ethereum address |
| `profileId:{id}` | `profileId:123` | Ethos profile ID |
| `service:discord:{id}` | `service:discord:797130033613242441` | Discord user ID |
| `service:farcaster:{id}` | `service:farcaster:1112412` | Farcaster user ID |
| `service:x.com:{id}` | `service:x.com:295218901` | Twitter user ID |
| `service:x.com:username:{handle}` | `service:x.com:username:VitalikButerin` | Twitter username |

---

## Core Endpoints for RepDraft

### 1. Get User Profile
```http
GET /user/by/address/{address}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  https://api.ethos.network/api/v2/user/by/address/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

**Response**:
```json
{
  "id": 123,
  "address": "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "profileId": 10,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

### 2. Get Credibility Score
```http
GET /score/address?address={address}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  "https://api.ethos.network/api/v2/score/address?address=0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
```

**Response**:
```json
{
  "score": 850,
  "address": "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
}
```

---

### 3. Get Vouches Received
```http
GET /vouches/received?userkey={userkey}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  "https://api.ethos.network/api/v2/vouches/received?userkey=address:0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
```

**Response**:
```json
[
  {
    "id": 456,
    "authorProfileId": 20,
    "subjectProfileId": 10,
    "createdAt": "2024-01-15T10:30:00Z",
    "comment": "Great contributor"
  }
]
```

---

### 4. Get Vouches Given
```http
GET /vouches/given?userkey={userkey}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  "https://api.ethos.network/api/v2/vouches/given?userkey=address:0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
```

---

### 5. Get Reviews Authored
```http
GET /reviews/authored?userkey={userkey}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  "https://api.ethos.network/api/v2/reviews/authored?userkey=address:0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
```

**Response**:
```json
[
  {
    "id": 789,
    "authorProfileId": 10,
    "subjectProfileId": 30,
    "content": "Excellent work on the project",
    "rating": 5,
    "createdAt": "2024-01-20T14:00:00Z"
  }
]
```

---

### 6. Get Activities
```http
GET /activities?userkey={userkey}&limit={limit}&offset={offset}
```

**Example**:
```bash
curl -H "X-Ethos-Client: repdraft@1.0" \
  "https://api.ethos.network/api/v2/activities?userkey=address:0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&limit=50"
```

**Response**:
```json
[
  {
    "id": 1001,
    "type": "VOUCH",
    "timestamp": "2024-01-15T10:30:00Z",
    "metadata": {
      "vouchId": 456
    }
  },
  {
    "id": 1002,
    "type": "REVIEW",
    "timestamp": "2024-01-20T14:00:00Z",
    "metadata": {
      "reviewId": 789
    }
  }
]
```

---

## TypeScript Integration Examples

### Basic Fetch Function
```typescript
async function fetchEthos<T>(endpoint: string): Promise<T> {
  const response = await fetch(
    `https://api.ethos.network/api/v2${endpoint}`,
    {
      headers: {
        'X-Ethos-Client': 'repdraft@1.0',
      },
    }
  );
  
  if (!response.ok) {
    throw new Error(`Ethos API error: ${response.status}`);
  }
  
  return response.json();
}
```

### Get User Score
```typescript
interface ScoreResponse {
  score: number;
  address: string;
}

async function getUserScore(address: string): Promise<number> {
  const data = await fetchEthos<ScoreResponse>(
    `/score/address?address=${address}`
  );
  return data.score;
}
```

### Get Vouch Count
```typescript
interface Vouch {
  id: number;
  authorProfileId: number;
  subjectProfileId: number;
  createdAt: string;
}

async function getVouchCount(address: string): Promise<number> {
  const vouches = await fetchEthos<Vouch[]>(
    `/vouches/received?userkey=address:${address}`
  );
  return vouches.length;
}
```

---

## Data Aggregation for RepDraft

### Get Complete User Stats
```typescript
async function getUserStats(address: string) {
  const [score, vouchesReceived, vouchesGiven, reviews] = await Promise.all([
    fetchEthos(`/score/address?address=${address}`),
    fetchEthos(`/vouches/received?userkey=address:${address}`),
    fetchEthos(`/vouches/given?userkey=address:${address}`),
    fetchEthos(`/reviews/authored?userkey=address:${address}`),
  ]);

  return {
    address,
    score: score.score,
    vouchesReceivedCount: vouchesReceived.length,
    vouchesGivenCount: vouchesGiven.length,
    reviewsAuthoredCount: reviews.length,
  };
}
```

### Calculate Activity Delta
```typescript
interface ActivitySnapshot {
  score: number;
  vouchCount: number;
  reviewCount: number;
  timestamp: Date;
}

async function calculateDelta(
  address: string,
  startSnapshot: ActivitySnapshot
): Promise<{
  scoreDelta: number;
  vouchDelta: number;
  reviewDelta: number;
}> {
  const current = await getUserStats(address);
  
  return {
    scoreDelta: Math.max(0, current.score - startSnapshot.score),
    vouchDelta: Math.max(0, current.vouchesReceivedCount - startSnapshot.vouchCount),
    reviewDelta: Math.max(0, current.reviewsAuthoredCount - startSnapshot.reviewCount),
  };
}
```

---

## Rate Limiting & Best Practices

1. **Always include `X-Ethos-Client` header** - Requests without this may be rate limited
2. **Cache responses** - Don't fetch the same data repeatedly
3. **Use batch requests** - Combine with `Promise.all()` when fetching multiple users
4. **Handle errors gracefully** - API may be temporarily unavailable
5. **Respect rate limits** - Implement exponential backoff if you hit limits

---

## Error Handling

```typescript
async function safeEthosFetch<T>(endpoint: string, retries = 3): Promise<T | null> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetchEthos<T>(endpoint);
    } catch (error) {
      if (i === retries - 1) {
        console.error('Ethos API failed after retries:', error);
        return null;
      }
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
  return null;
}
```

---

## Mock Data for Development

If Ethos API is unavailable, use this mock data structure:

```typescript
const mockUserData = {
  address: "0x1234567890123456789012345678901234567890",
  score: 750,
  vouchesReceived: [
    { id: 1, from: "0xaaaa", timestamp: "2024-01-15T10:00:00Z" },
    { id: 2, from: "0xbbbb", timestamp: "2024-01-16T10:00:00Z" },
  ],
  vouchesGiven: [
    { id: 3, to: "0xcccc", timestamp: "2024-01-17T10:00:00Z" },
  ],
  reviews: [
    { id: 4, content: "Great work!", timestamp: "2024-01-18T10:00:00Z" },
  ],
};
```

---

## Resources

- **Full Documentation**: https://developers.ethos.network
- **API v2 Reference**: https://developers.ethos.network/api-documentation/api-v2
- **Quickstart Guide**: https://developers.ethos.network/api-documentation/vibe-coding-quickstart
- **OpenAPI Spec**: https://api.ethos.network/docs/openapi.json
- **LLM Docs**: https://developers.ethos.network/llms-full.txt

---

## Test Addresses

Use these for development/testing:

```
Vitalik Buterin: 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

Find more addresses by browsing https://app.ethos.network