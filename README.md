# QuickCart

Hyperlocal open-market grocery bridge connecting food traders in Moniya, Bodija, and Ojoo directly with buyers across Ibadan.

QuickCart operates as a two-sided marketplace bridge (similar to ride-hailing networks for transit): rather than maintaining proprietary supermarket inventory, it connects independent market stall traders, grain merchants, and provision stockists with residential households and students.

Shoppers can snap a smartphone photo of a handwritten grocery note, an old market slip, or type a colloquial list in Nigerian Pidgin or standard English. The platform digitizes the list, maps line items to verified open-market stalls with live stock checks, computes deterministic totals in Naira (₦), and dispatches orders to local motorcycle couriers via WhatsApp.

---

## System Overview

```
[ Handwritten Paper Slip / Pidgin Text ]
                     │
                     ▼
         POST /api/parse (Express proxy)
                     │
                     ├─► Gemini 2.5 Flash Multimodal OCR
                     │     • Line segmentation and Pidgin phrase tokenization
                     │     • Structured JSON output schema enforcement
                     │
                     ├─► Deterministic Market Catalog Engine
                     │     • Exact SKU and colloquial alias matching
                     │     • Nigerian measurement conversion (Congo, Derica, Paint Rubber)
                     │     • Live stock limit clamping & out-of-stock guards
                     │     • Month-over-month price trend tracking (up, down, stable)
                     │
                     ├─► Ibadan Zone Delivery Dispatch
                     │     • 11 localized delivery zones (Moniya to Challenge)
                     │     • GPS auto-pinpoint via reverse geocoding
                     │
                     └─► WhatsApp Checkout & Direct Merchant Settlement
                           • Pre-formatted WhatsApp order manifest
                           • Verified corporate bank transfer (OPay & GTBank)
```

---

## Core Capabilities

### 1. Multimodal List Ingestion
Processes camera photos of lined notebook paper, ballpoint scribbles, crumpled paper receipts, and unstructured text in English or Nigerian Pidgin (e.g. *"2 congo of rice, 3 indomie, 1 tin tomato and crate of egg"*).

### 2. Deterministic Financial Safety
AI is strictly restricted to perception and extraction (reading what is written). All financial arithmetic, unit pricing, discounts, delivery fees, and order totals are computed deterministically by TypeScript domain logic. The AI model has no capability to generate or hallucinate prices.

### 3. Open-Market Unit Normalization
Supports traditional Nigerian open-market measures alongside standard packaged SKUs:
- **Congo**: Standard grain measurement cylinder (approx. 1.2 kg to 1.3 kg dry grains).
- **Derica**: Metal tin measure (approx. 850 grams).
- **Paint Rubber**: 4-litre plastic bucket measure (approx. 4.0 kg).
- **Crate**: Cardboard tray of 30 farm-fresh poultry eggs.
- **Carton**: Standard manufacturer box (e.g., Indomie 40-pack).

### 4. Real-Time Price Trend Intelligence
Tracks month-over-month price changes across Moniya Central Market and Bodija wholesale depots, flagging whether staple food costs are trending upward, downward, or remaining stable.

### 5. Live Stock Limits & Clamping
Enforces physical stall inventory availability. Items with zero stock cannot be added to cart, and quantities are capped at available market stall volumes.

### 6. Customer Order History & Weekly Food Timetable
Customers can enter their phone number to pull previous order history, reorder recurring pantry essentials with one click, and view a customized 7-day Nigerian meal timetable (Breakfast, Lunch, Dinner) generated from the ingredients in their order.

### 7. WhatsApp Dispatch & Merchant Settlement
Generates an itemized order manifest with delivery coordinates, customer contact, and payment reference sent directly to the dispatch desk (+2348083918979). Supports Cash on Delivery, POS on delivery, and instant corporate bank transfers (OPay: 8155379789, GTBank: 0561627855).

---

## Tech Stack

- **Client**: React 19, TypeScript, Tailwind CSS, Vite, Lucide Icons
- **Server**: Node.js, Express (`server.ts` with Vite development middleware)
- **OCR & NLP**: `@google/genai` TypeScript SDK (Gemini 2.5 Flash multimodal)
- **Geolocation**: OpenStreetMap Nominatim reverse geocoding with device GPS fallback
- **State & Storage**: Client-side localStorage persistence for cart, order lifecycle, and notifications

---

## Directory Layout

```
.
├── api/
│   └── parse.ts               # Express handler for Gemini multimodal OCR
├── src/
│   ├── App.tsx                # Main application state, views, and checkout flow
│   ├── catalogData.ts         # SKU inventory, open-market aliases, stock, price trends
│   ├── locationData.ts        # 11 Ibadan delivery zones, hub coordinates, reverse geocoder
│   ├── types.ts               # Domain types for items, orders, trends, and API contracts
│   ├── components/
│   │   ├── CustomerOrderTrackerModal.tsx  # Public order status tracking
│   │   ├── DeliveryZonesModal.tsx         # Delivery rate table & zone coverage
│   │   ├── FaqSection.tsx                 # Market logistics and bridge model FAQ
│   │   ├── FoodTimetableSection.tsx       # Weekly Nigerian meal planner based on order
│   │   ├── MyOrdersModal.tsx              # Phone-filtered history & instant reorder
│   │   ├── NotificationToast.tsx          # Order status chimes & browser notifications
│   │   ├── OrderTimeline.tsx              # Order progress pipeline (Received -> Delivered)
│   │   ├── PriceTrends.tsx                # Market price trends filter bar and inspection modal
│   │   ├── StoreInfoModal.tsx             # Partner hub hours, hotline, and bank details
│   │   └── UnitGuideModal.tsx             # Nigerian open-market volume conversion guide
│   └── utils/
│       ├── geocodeHelper.ts   # Haversine distance calculator & GPS zone matcher
│       └── imageHelper.ts     # Canvas rasterizer & test list samples
├── server.ts                  # Development Express server with Vite middleware
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18.0.0 or higher
- npm 9.0.0 or higher
- Gemini API key from Google AI Studio

### Installation

1. Clone repository:
   ```bash
   git clone https://github.com/Jubril03/quick-cart.git
   cd quick-cart
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Add your Gemini API key in `.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. Start development server:
   ```bash
   npm run dev
   ```
   The local application will be available at `http://localhost:3000`.

5. Build for production:
   ```bash
   npm run build
   ```

---

## API Reference

### `POST /api/parse`

Ingests either a base64-encoded image or text string and parses it into confirmed catalog SKUs.

**Request Body:**
```json
{
  "text": "2 congo of rice, 1 carton indomie, 3 peak milk and one crate of eggs",
  "image": {
    "data": "data:image/jpeg;base64,...",
    "mimeType": "image/jpeg"
  }
}
```

**Response:**
```json
{
  "success": true,
  "transcription": "2 congo of rice, 1 carton indomie, 3 peak milk, 1 crate of eggs",
  "cart": {
    "rice_5kg": 1,
    "indomie_carton": 1,
    "peak_milk_tin": 3,
    "eggs_crate": 1
  },
  "detectedItems": [
    {
      "catalogId": "rice_5kg",
      "quantity": 1,
      "matchedName": "Rice (5kg Bag)",
      "originalQuery": "2 congo of rice",
      "unitPrice": 8500,
      "lineTotal": 8500
    }
  ],
  "unmatchedNotes": [],
  "summary": "Extracted 4 grocery items from list"
}
```

---

## Delivery Zones & Coverage

QuickCart covers 11 major postal and residential zones across Ibadan:

| Zone | Primary Coverage | Flat Fee (₦) | Est. ETA |
|------|------------------|--------------|----------|
| Zone 1 | Moniya Central, Train Station & Akinyele | ₦400 | 10–20 mins |
| Zone 2 | Ojoo, Shasha & Akingbile | ₦500 | 15–25 mins |
| Zone 3 | University of Ibadan (UI Campus) & Agbowo | ₦700 | 20–30 mins |
| Zone 4 | Bodija (Old & New), Housing & Secretariat | ₦900 | 25–35 mins |
| Zone 5 | Sango, Mokola & Veterinary | ₦800 | 20–30 mins |
| Zone 6 | Dugbe Commercial District & Adamasingba | ₦1,000 | 30–40 mins |
| Zone 7 | Ring Road, Challenge & Molete | ₦1,200 | 35–45 mins |
| Zone 8 | Eleyele, Jericho & Idi-Ishin | ₦1,100 | 30–45 mins |
| Zone 9 | Iwo Road, Agodi Gate & Bashorun | ₦1,200 | 35–50 mins |
| Zone 10 | Akobo, General Gas & Kolapo Ishola | ₦1,300 | 35–50 mins |
| Zone 11 | Oluyole Estate, New Garage & Toll Gate | ₦1,500 | 40–55 mins |

---

## Contact & Fulfillment Partner Hub

- **Central Hub**: Plot 12, Oyo-Ibadan Expressway, Moniya Central (Opposite Train Station Road), Moniya, Ibadan, Oyo State
- **Customer Hotline**: +2348155379789
- **WhatsApp Dispatch**: +2348083918979
- **Settlement Accounts**:
  - OPay: `8155379789` (QuickCart Nig Ltd)
  - Guaranty Trust Bank (GTB): `0561627855` (QuickCart Nig Ltd)
