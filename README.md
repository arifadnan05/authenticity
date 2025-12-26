# 🛍️ Authenticity - Authentic User Review Platform

**Bangladesh's first authentic review platform where you cannot submit a review without uploading a product image.**

## 🎯 Main Concept

The biggest problem when buying products online is **fake reviews**. People don't know which reviews are genuine and which are fabricated.

**Product Hunt BD** solves this problem with an **Image-Required Review System**. Users cannot submit reviews unless they upload an actual photo of the product they purchased.

## 💡 Problems This Platform Solves

### 1. **Fake Review Prevention** 🚫
- **Problem**: Online marketplaces are flooded with paid/fake reviews
- **Solution**: Mandatory product image upload with every review
- **Result**: Only real buyers can review products

### 2. **Product Discovery Made Easy** 🔍
- **Problem**: Hard to find and compare products across different sites
- **Solution**: AI-powered smart search with Google integration
- **Result**: Find any product instantly, all in one place

### 3. **Duplicate Product Clutter** 🎭
- **Problem**: Same product appears multiple times in search results
- **Solution**: 3-layer duplicate detection system (image matching, title similarity)
- **Result**: Clean, organized search results

### 4. **Slow Search Experience** ⚡
- **Problem**: Searching same products repeatedly wastes time
- **Solution**: Smart database caching - search once, get instant results forever
- **Result**: Lightning-fast searches after first lookup

### 5. **Spam & Low-Quality Reviews** 🗑️
- **Problem**: Spam reviews with promotional content or gibberish
- **Solution**: Advanced spam detection + 5-minute rate limiting
- **Result**: High-quality, genuine reviews only

### 6. **No Trending Product Insights** 📊
- **Problem**: Don't know what others are searching for or buying
- **Solution**: Trending products section based on search analytics
- **Result**: See what's popular in Bangladesh right now

## ✨ Key Features

### 🔐 Authentic Review System
- **Image Upload Mandatory**: No image = No review
- **ImgBB Integration**: Reliable image hosting
- **Spam Protection**: AI-powered spam detection
- **Rate Limiting**: Prevents review bombing (5-min cooldown)
- **Star Ratings**: 1-5 star system with average calculation

### 🔍 Smart Search
- **Database-First**: Searches local cache first (instant results)
- **Google Fallback**: Auto-searches Google if not in database
- **AI Suggestions**: Real-time Google autocomplete
- **Keyword Matching**: Only shows relevant products

### 📊 Product Analytics
- **Search Count Tracking**: See how many times a product was searched
- **Trending Products**: Most searched items on homepage
- **Last Searched Date**: Fresh product information

### 🎨 Modern UI/UX
- **Mobile-First Design**: Optimized for smartphones
- **Gen-Z Aesthetic**: Gradients, glassmorphism, smooth animations
- **Responsive**: Works on all screen sizes
- **Fast & Smooth**: Optimized performance

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js Server Actions (no API routes)
- **Database**: MongoDB with Mongoose
- **Image Hosting**: ImgBB API
- **Search**: Google Custom Search API
- **Icons**: Lucide React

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

## 🔒 Security Features

- **Input Sanitization**: Prevents XSS attacks
- **Spam Detection**: Advanced pattern recognition
- **Rate Limiting**: Anti-spam protection
- **Image Validation**: File type and size checks
- **MongoDB Security**: Schema validation & indexing

## 🎯 How It Works

1. **User searches product** → AI suggestions appear
2. **System checks database** → If found, instant results
3. **If not found** → Searches Google → Saves to database
4. **User views product** → Sees all authentic reviews
5. **User submits review** → Must upload image → Spam check → Saved
6. **Next user** → Sees authentic review with proof

## 💙 Made for Bangladesh

Built to help Bangladeshi shoppers make informed decisions through authentic, image-verified reviews.

---

**The future of authentic product reviews starts here. 🚀**