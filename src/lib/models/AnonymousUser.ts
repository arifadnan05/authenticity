import mongoose, { Schema, Model } from "mongoose";

export interface IAnonymousUser {
  // Identity
  uniqueUserId: string;
  visitorId: string;

  // Device & Browser Information
  deviceInfo: {
    userAgent: string;
    platform: string; // Windows, Mac, Linux, Android, iOS
    browser: string; // Chrome, Firefox, Safari, etc.
    browserVersion: string;
    screenResolution: string; // 1920x1080
    colorDepth: number;
    pixelRatio: number;
    touchSupport: boolean;
    languages: string[];
    timezone: string;
    timezoneOffset: number;
  };

  // Location Data
  location: {
    country?: string;
    countryCode?: string;
    city?: string;
    region?: string;
    latitude?: number;
    longitude?: number;
    ipAddress?: string;
    isp?: string;
  };

  // Behavioral Data
  behavior: {
    totalClicks: number;
    totalScrolls: number;
    averageSessionDuration: number; // in seconds
    totalTimeSpent: number; // in seconds
    bounceRate: number; // percentage
    pagesPerSession: number;
    preferredTimeToVisit: string[]; // ["morning", "evening"]
    daysOfWeekActive: number[]; // [1,2,5] = Monday, Tuesday, Friday
  };

  // Product Interactions (Flattened)
  viewedProducts: {
    productId: string;
    productTitle: string;
    category?: string;
    viewCount: number;
    totalTimeSpent: number; // seconds spent on this product
    firstViewed: Date;
    lastViewed: Date;
    clicked: boolean;
    addedToWishlist: boolean;
  }[];

  searchHistory: {
    query: string;
    timestamp: Date;
    resultsCount: number;
    clickedResults: number;
    refinedSearch: boolean;
  }[];

  interests: {
    category: string;
    viewCount: number;
    searchCount: number;
    clickCount: number;
    totalTimeSpent: number;
    lastInteraction: Date;
    interestScore: number; // weighted score
  }[];

  productStats: {
    totalProductViews: number;
    totalProductClicks: number;
  };

  // Preferences
  preferences: {
    favoriteCategories: string[];
    favoriteBrands: string[];
    priceRangePreference: {
      min: number;
      max: number;
      currency: string;
    };
    preferredLanguage: string;
    notificationPreference: string; // "all", "important", "none"
    displayMode: string; // "light", "dark", "auto"
  };

  // Reviews & Engagement
  engagement: {
    totalReviewsSubmitted: number;
    totalReviewsHelpful: number;
    averageRatingGiven: number;
    lastReviewDate?: Date;
    commentsPosted: number;
    productsShared: number;
  };

  // Session Tracking
  sessions: {
    sessionId: string;
    startTime: Date;
    endTime?: Date;
    duration: number; // seconds
    pagesVisited: string[];
    actionsPerformed: {
      action: string; // "search", "view", "click", "scroll"
      timestamp: Date;
      data?: unknown;
    }[];
    entryPage: string;
    exitPage?: string;
    referrer?: string;
  }[];

  // Purchase Intent Signals
  purchaseIntent: {
    highIntentProducts: string[]; // Products viewed multiple times
    comparisonProducts: string[][]; // Products compared together
    abandonedViews: string[]; // Products viewed but not acted on
    priceCheckCount: number;
    frequentSearchTerms: string[];
    urgencySignals: number; // How many times showed urgent behavior
  };

  // Metadata
  metadata: {
    firstSeen: Date;
    lastSeen: Date;
    totalSessions: number;
    totalPageViews: number;
    accountAge: number; // days since first seen
    isReturningUser: boolean;
    userSegment: string; // "new", "casual", "active", "power"
    lifetimeValue: number; // calculated score
    churnRisk: number; // 0-100 percentage
  };

  // AI/ML Ready Fields
  mlFeatures: {
    embeddingVector?: number[]; // For recommendation systems
    clusterGroup?: string; // User clustering
    predictedInterests?: string[];
    nextBestAction?: string;
    personalityType?: string; // "browser", "researcher", "buyer"
  };
}

const ViewedProductSchema = new Schema(
  {
    productId: { type: String, required: true },
    productTitle: { type: String, required: true },
    category: String,
    viewCount: { type: Number, default: 1 },
    totalTimeSpent: { type: Number, default: 0 },
    firstViewed: { type: Date, default: Date.now },
    lastViewed: { type: Date, default: Date.now },
    clicked: { type: Boolean, default: false },
    addedToWishlist: { type: Boolean, default: false },
  },
  { _id: false }
);

const SearchHistorySchema = new Schema(
  {
    query: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    resultsCount: { type: Number, default: 0 },
    clickedResults: { type: Number, default: 0 },
    refinedSearch: { type: Boolean, default: false },
  },
  { _id: false }
);

const InterestSchema = new Schema(
  {
    category: { type: String, required: true },
    viewCount: { type: Number, default: 0 },
    searchCount: { type: Number, default: 0 },
    clickCount: { type: Number, default: 0 },
    totalTimeSpent: { type: Number, default: 0 },
    lastInteraction: { type: Date, default: Date.now },
    interestScore: { type: Number, default: 0 },
  },
  { _id: false }
);

const AnonymousUserSchema = new Schema<IAnonymousUser>(
  {
    uniqueUserId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    visitorId: {
      type: String,
      required: true,
      index: true,
    },

    deviceInfo: {
      userAgent: String,
      platform: String,
      browser: String,
      browserVersion: String,
      screenResolution: String,
      colorDepth: Number,
      pixelRatio: Number,
      touchSupport: Boolean,
      languages: [String],
      timezone: String,
      timezoneOffset: Number,
    },

    location: {
      country: String,
      countryCode: String,
      city: String,
      region: String,
      latitude: Number,
      longitude: Number,
      ipAddress: String,
      isp: String,
    },

    behavior: {
      totalClicks: { type: Number, default: 0 },
      totalScrolls: { type: Number, default: 0 },
      averageSessionDuration: { type: Number, default: 0 },
      totalTimeSpent: { type: Number, default: 0 },
      bounceRate: { type: Number, default: 0 },
      pagesPerSession: { type: Number, default: 0 },
      preferredTimeToVisit: [String],
      daysOfWeekActive: [Number],
    },

    viewedProducts: [ViewedProductSchema],
    searchHistory: [SearchHistorySchema],
    interests: [InterestSchema],

    productStats: {
      totalProductViews: { type: Number, default: 0 },
      totalProductClicks: { type: Number, default: 0 },
    },

    preferences: {
      favoriteCategories: [String],
      favoriteBrands: [String],
      priceRangePreference: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 999999 },
        currency: { type: String, default: "BDT" },
      },
      preferredLanguage: { type: String, default: "bn" },
      notificationPreference: { type: String, default: "all" },
      displayMode: { type: String, default: "light" },
    },

    engagement: {
      totalReviewsSubmitted: { type: Number, default: 0 },
      totalReviewsHelpful: { type: Number, default: 0 },
      averageRatingGiven: { type: Number, default: 0 },
      lastReviewDate: Date,
      commentsPosted: { type: Number, default: 0 },
      productsShared: { type: Number, default: 0 },
    },

    sessions: [
      {
        sessionId: String,
        startTime: { type: Date, default: Date.now },
        endTime: Date,
        duration: { type: Number, default: 0 },
        pagesVisited: [String],
        actionsPerformed: [
          {
            action: String,
            timestamp: { type: Date, default: Date.now },
            data: Schema.Types.Mixed,
          },
        ],
        entryPage: String,
        exitPage: String,
        referrer: String,
      },
    ],

    purchaseIntent: {
      highIntentProducts: [String],
      comparisonProducts: [[String]],
      abandonedViews: [String],
      priceCheckCount: { type: Number, default: 0 },
      frequentSearchTerms: [String],
      urgencySignals: { type: Number, default: 0 },
    },

    metadata: {
      firstSeen: { type: Date, default: Date.now },
      lastSeen: { type: Date, default: Date.now },
      totalSessions: { type: Number, default: 0 },
      totalPageViews: { type: Number, default: 0 },
      accountAge: { type: Number, default: 0 },
      isReturningUser: { type: Boolean, default: false },
      userSegment: { type: String, default: "new" },
      lifetimeValue: { type: Number, default: 0 },
      churnRisk: { type: Number, default: 0 },
    },

    mlFeatures: {
      embeddingVector: [Number],
      clusterGroup: String,
      predictedInterests: [String],
      nextBestAction: String,
      personalityType: String,
    },
  },
  {
    timestamps: true,
  }
);

// Comprehensive Indexes
AnonymousUserSchema.index({ uniqueUserId: 1, "metadata.lastSeen": -1 });
AnonymousUserSchema.index({
  "productInteractions.categoryInterests.category": 1,
});
AnonymousUserSchema.index({ "metadata.userSegment": 1 });
AnonymousUserSchema.index({ "metadata.isReturningUser": 1 });
AnonymousUserSchema.index({ "location.country": 1 });
AnonymousUserSchema.index({ "deviceInfo.platform": 1 });

// Prevent Mongoose Recompilation Error in Next.js (HMR)
// If the model exists, delete it to prevent "OverwriteModelError" or using stale schema
if (process.env.NODE_ENV !== "production" && mongoose.models.AnonymousUser) {
  delete mongoose.models.AnonymousUser;
}

const AnonymousUserModel: Model<IAnonymousUser> =
  mongoose.models.AnonymousUser ||
  mongoose.model<IAnonymousUser>("AnonymousUser", AnonymousUserSchema);

export default AnonymousUserModel;
