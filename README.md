# 🛍️ Authenticity - Authentic User Review Platform

**Bangladesh's first authentic review platform where you cannot submit a review without uploading a product image.**

> **Status**: 🟢 Production Ready | **Stack**: Next.js 16, MongoDB, TypeScript

## 🎯 Main Concept

The biggest problem when buying products online is **fake reviews**. People don't know which reviews are genuine and which are fabricated.

**Authenticity** solves this problem with an **Image-Required Review System**. Users cannot submit reviews unless they upload an actual photo of the product they purchased. We combine this with **Advanced Anonymous User Tracking** to personalize the experience and prevent fraud without requiring sign-ups.

## 💡 Key Solutions

### 1. **Fake Review Prevention** 🚫

- **Problem**: Marketplaces are flooded with paid/bot reviews.
- **Solution**: Mandatory product image upload + **Hardware-based User Fingerprinting**.
- **Result**: 100% genuine reviews from real buyers.

### 2. **Advanced User Tracking (No Login Required)** 🕵️‍♂️

- **Concept**: We track users anonymously using a sophisticated fingerprinting system (Cookies + Device Info).
- **Data Collected**:
  - **Behavior**: Clicks, scrolls, time spent, bounce rate.
  - **Interests**: Tracks viewed categories and generates an "Interest Score".
  - **Purchase Intent**: Identifies "High Intent" users based on repetitive viewing behavior.
- **Benefit**: Personalized recommendations without forcing users to create an account.

### 3. **Hybrid Smart Search** 🧠

- **Logic**: First searches our **Local MongoDB** (ms latency). If missing, falls back to **Google Custom Search API**, deduplicates results, and caches them forever.
- **Result**: The database grows smarter with every search. Includes **AI-powered Suggestions**.

### 4. **Spam & ReDoS Protection** 🛡️

- **Security**:
  - **ReDoS Protection**: Custom `escapeRegex` utility to prevent Regex Denial of Service attacks.
  - **Rate Limiting**: Strict 5-minute cooldown per unique user ID.
  - **File Validation**: Server-side checks for file size (Max 5MB) and type (Images only).

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Server Actions (Zero-API architecture)
- **Database**: MongoDB (Mongoose with Strict Schema Validation)
- **Tracking**: Custom `UserTrackingProvider`, FingerprintJS concept
- **Image Hosting**: ImgBB API
- **Search**: Google Custom Search JSON API

## 📂 Project Structure

```bash
src/
├── actions/            # Server Actions (Backend Logic)
│   ├── product/       # Product Search & Management
│   ├── review/        # Review Submission & Uploads
│   ├── suggestion/    # Smart Search Suggestions
│   └── tracking/      # User Fingerprinting & Analytics
├── lib/               # Database Models & Connections
│   ├── models/        # Mongoose Schemas (AnonymousUser, Product, Review)
│   └── mongodb.ts     # DB Connection Utility
├── components/        # UI Components (ReviewForm, ProductList)
└── app/               # Next.js App Router Pages
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Create `.env.local`:

```env
MONGODB_URI=your_mongodb_connection_string
GOOGLE_API_KEY=your_google_api_key
GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id
IMGBB_API_KEY=your_imgbb_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Development Server

```bash
npm run dev
```

## 📊 Analytics & Insights

The platform now builds a comprehensive **Anonymous Digital Twin** for every visitor:

- **Session Recording**: Tracks entry/exit pages, duration, and referrals.
- **Interest Graph**: Calculates scores for categories (e.g., "Electronics: 85%", "Fashion: 20%").
- **Device Fingerprint**: Tracks OS, Screen Resolution, Browser for fraud detection.

## 💙 Made for Bangladesh

Built to help Bangladeshi shoppers make informed decisions through authentic, image-verified reviews.

---

**The future of authentic product reviews starts here. 🚀**
