"use server";

import { cookies, headers } from "next/headers";
import connectDB from "@/lib/mongodb";
import { ApiResponse } from "@/types";
import AnonymousUserModel, { IAnonymousUser } from "@/lib/models/AnonymousUser";

const COOKIE_NAME = "unique_user_id";
const SESSION_COOKIE = "session_id";
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

/**
 * Initialize user with comprehensive data collection
 */
export async function initializeUser(
  visitorId: string,
  deviceInfo: IAnonymousUser["deviceInfo"],
  locationData: IAnonymousUser["location"]
): Promise<ApiResponse<{ uniqueUserId: string; sessionId: string }>> {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const headersList = await headers();

    let uniqueUserId = cookieStore.get(COOKIE_NAME)?.value;
    let sessionId = cookieStore.get(SESSION_COOKIE)?.value;

    // Generate new session ID
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      cookieStore.set(SESSION_COOKIE, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 60, // 30 minutes
        path: "/",
      });
    }

    const referer = headersList.get("referer") || "direct";
    const currentPage = headersList.get("x-pathname") || "/";

    // Existing user
    if (uniqueUserId) {
      const existingUser = await AnonymousUserModel.findOne({ uniqueUserId });

      if (existingUser) {
        // Calculate account age
        const accountAge = Math.floor(
          (Date.now() - existingUser.metadata.firstSeen.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        // Determine user segment
        const userSegment = getUserSegment(
          existingUser.metadata.totalSessions,
          accountAge
        );

        // Update user
        await AnonymousUserModel.updateOne(
          { uniqueUserId },
          {
            $set: {
              "metadata.lastSeen": new Date(),
              "metadata.isReturningUser": true,
              "metadata.accountAge": accountAge,
              "metadata.userSegment": userSegment,
              deviceInfo,
              location: locationData,
            },
            $inc: {
              "metadata.totalSessions": 1,
              "metadata.totalPageViews": 1,
            },
            $push: {
              sessions: {
                sessionId,
                startTime: new Date(),
                pagesVisited: [currentPage],
                entryPage: currentPage,
                referrer: referer,
                actionsPerformed: [],
              },
            },
          }
        );

        return {
          success: true,
          data: { uniqueUserId, sessionId },
        };
      }
    }

    // New user
    uniqueUserId = `user-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    await AnonymousUserModel.create({
      uniqueUserId,
      visitorId,
      deviceInfo,
      location: locationData,
      behavior: {
        totalClicks: 0,
        totalScrolls: 0,
        averageSessionDuration: 0,
        totalTimeSpent: 0,
        bounceRate: 0,
        pagesPerSession: 1,
        preferredTimeToVisit: [],
        daysOfWeekActive: [],
      },
      viewedProducts: [],
      searchHistory: [],
      interests: [],

      productStats: {
        totalProductViews: 0,
        totalProductClicks: 0,
      },
      preferences: {
        favoriteCategories: [],
        favoriteBrands: [],
        priceRangePreference: { min: 0, max: 999999, currency: "BDT" },
        preferredLanguage: "bn",
        notificationPreference: "all",
        displayMode: "light",
      },
      engagement: {
        totalReviewsSubmitted: 0,
        totalReviewsHelpful: 0,
        averageRatingGiven: 0,
        commentsPosted: 0,
        productsShared: 0,
      },
      sessions: [
        {
          sessionId,
          startTime: new Date(),
          pagesVisited: [currentPage],
          entryPage: currentPage,
          referrer: referer,
          actionsPerformed: [],
        },
      ],
      purchaseIntent: {
        highIntentProducts: [],
        comparisonProducts: [],
        abandonedViews: [],
        priceCheckCount: 0,
        frequentSearchTerms: [],
        urgencySignals: 0,
      },
      metadata: {
        firstSeen: new Date(),
        lastSeen: new Date(),
        totalSessions: 1,
        totalPageViews: 1,
        accountAge: 0,
        isReturningUser: false,
        userSegment: "new",
        lifetimeValue: 0,
        churnRisk: 0,
      },
      mlFeatures: {},
    });

    // Set permanent cookie
    cookieStore.set(COOKIE_NAME, uniqueUserId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });

    return {
      success: true,
      data: { uniqueUserId, sessionId },
    };
  } catch (error) {
    console.error("Initialize user error:", error);
    return {
      success: false,
      error: "Failed to initialize user",
    };
  }
}

/**
 * Determine user segment based on behavior
 */
function getUserSegment(totalSessions: number, accountAge: number): string {
  if (accountAge === 0) return "new";
  if (totalSessions >= 20 && accountAge <= 30) return "power";
  if (totalSessions >= 10) return "active";
  if (totalSessions >= 3) return "casual";
  return "dormant";
}

/**
 * Get current user and session IDs
 */
export async function getCurrentIds(): Promise<{
  userId: string | null;
  sessionId: string | null;
}> {
  const cookieStore = await cookies();
  return {
    userId: cookieStore.get(COOKIE_NAME)?.value || null,
    sessionId: cookieStore.get(SESSION_COOKIE)?.value || null,
  };
}

/**
 * Track comprehensive search data
 */
export async function trackSearch(
  query: string,
  resultsCount: number,
  clickedResults: number = 0
): Promise<ApiResponse<null>> {
  try {
    const { userId } = await getCurrentIds();
    if (!userId) return { success: false, error: "User not found" };

    await connectDB();

    // Check if this is a refined search
    const user = await AnonymousUserModel.findOne({ uniqueUserId: userId });
    const lastSearch = user?.searchHistory?.[user.searchHistory.length - 1];

    const refinedSearch =
      lastSearch &&
      Date.now() - lastSearch.timestamp.getTime() < 60000 && // Within 1 minute
      query.toLowerCase().includes(lastSearch.query.toLowerCase());

    await AnonymousUserModel.updateOne(
      { uniqueUserId: userId },
      {
        $push: {
          searchHistory: {
            query,
            timestamp: new Date(),
            resultsCount,
            clickedResults,
            refinedSearch,
          },
        },
        $addToSet: {
          "purchaseIntent.frequentSearchTerms": query,
        },
        $set: { "metadata.lastSeen": new Date() },
      }
    );

    return { success: true };
  } catch (error) {
    console.error("Track search error:", error);
    return { success: false, error: "Failed to track search" };
  }
}

/**
 * Track comprehensive product view
 */
export async function trackProductView(
  productId: string,
  productTitle: string,
  category?: string,
  timeSpent: number = 0
): Promise<ApiResponse<null>> {
  try {
    const { userId, sessionId } = await getCurrentIds();
    if (!userId) return { success: false, error: "User not found" };

    await connectDB();

    const user = await AnonymousUserModel.findOne({
      uniqueUserId: userId,
      "viewedProducts.productId": productId,
    });

    if (user) {
      // Update existing product view
      await AnonymousUserModel.updateOne(
        {
          uniqueUserId: userId,
          "productInteractions.viewedProducts.productId": productId,
        },
        {
          $inc: {
            "viewedProducts.$.viewCount": 1,
            "viewedProducts.$.totalTimeSpent": timeSpent,
            "productStats.totalProductViews": 1,
          },
          $set: {
            "viewedProducts.$.lastViewed": new Date(),
            "metadata.lastSeen": new Date(),
          },
        }
      );

      // Check for high intent (viewed 3+ times)
      const product = user.viewedProducts?.find(
        (p) => p.productId === productId
      );

      if (product && product.viewCount >= 2) {
        await AnonymousUserModel.updateOne(
          { uniqueUserId: userId },
          {
            $addToSet: { "purchaseIntent.highIntentProducts": productId },
            $inc: { "purchaseIntent.urgencySignals": 1 },
          }
        );
      }
    } else {
      // Add new product view
      await AnonymousUserModel.updateOne(
        { uniqueUserId: userId },
        {
          $push: {
            viewedProducts: {
              productId,
              productTitle,
              category,
              viewCount: 1,
              totalTimeSpent: timeSpent,
              firstViewed: new Date(),
              lastViewed: new Date(),
              clicked: false,
              addedToWishlist: false,
            },
          },
          $inc: { "productStats.totalProductViews": 1 },
          $set: { "metadata.lastSeen": new Date() },
        }
      );
    }

    // Track category interest
    if (category) {
      await trackCategoryInterest(userId, category, "view", timeSpent);
    }

    // Track session action
    await trackSessionAction(userId, sessionId, "view_product", {
      productId,
      productTitle,
      category,
      timeSpent,
    });

    return { success: true };
  } catch (error) {
    console.error("Track product view error:", error);
    return { success: false, error: "Failed to track product view" };
  }
}

/**
 * Track category interest with scoring
 */
async function trackCategoryInterest(
  userId: string,
  category: string,
  actionType: "view" | "search" | "click",
  timeSpent: number = 0
): Promise<void> {
  const user = await AnonymousUserModel.findOne({
    uniqueUserId: userId,
    "interests.category": category,
  });

  const weights = { view: 1, search: 2, click: 3 };
  const scoreIncrease = weights[actionType] + (timeSpent > 30 ? 2 : 0);

  if (user) {
    // Update existing category
    const updateObj: any = {
      $set: {
        "interests.$.lastInteraction": new Date(),
      },
      $inc: {
        "interests.$.interestScore": scoreIncrease,
      },
    };

    if (actionType === "view") {
      updateObj.$inc["interests.$.viewCount"] = 1;
      updateObj.$inc["interests.$.totalTimeSpent"] = timeSpent;
    } else if (actionType === "search") {
      updateObj.$inc["interests.$.searchCount"] = 1;
    } else if (actionType === "click") {
      updateObj.$inc["interests.$.clickCount"] = 1;
    }

    await AnonymousUserModel.updateOne(
      {
        uniqueUserId: userId,
        "interests.category": category,
      },
      updateObj
    );
  } else {
    // Add new category
    await AnonymousUserModel.updateOne(
      { uniqueUserId: userId },
      {
        $push: {
          interests: {
            category,
            viewCount: actionType === "view" ? 1 : 0,
            searchCount: actionType === "search" ? 1 : 0,
            clickCount: actionType === "click" ? 1 : 0,
            totalTimeSpent: timeSpent,
            lastInteraction: new Date(),
            interestScore: scoreIncrease,
          },
        },
      }
    );
  }

  // Update favorite categories (top 5)
  const updatedUser = await AnonymousUserModel.findOne({
    uniqueUserId: userId,
  });
  if (updatedUser) {
    const topCategories = updatedUser.interests
      .sort((a, b) => b.interestScore - a.interestScore)
      .slice(0, 5)
      .map((c) => c.category);

    await AnonymousUserModel.updateOne(
      { uniqueUserId: userId },
      { $set: { "preferences.favoriteCategories": topCategories } }
    );
  }
}

/**
 * Track session actions
 */
async function trackSessionAction(
  userId: string | null,
  sessionId: string | null,
  action: string,
  data: any
): Promise<void> {
  if (!userId || !sessionId) return;

  await AnonymousUserModel.updateOne(
    {
      uniqueUserId: userId,
      "sessions.sessionId": sessionId,
    },
    {
      $push: {
        "sessions.$.actionsPerformed": {
          action,
          timestamp: new Date(),
          data,
        },
      },
    }
  );
}

/**
 * Track user behavior (clicks, scrolls, time)
 */
export async function trackBehavior(behaviorData: {
  clicks: number;
  scrolls: number;
  timeSpent: number;
  timeOfDay: string;
  dayOfWeek: number;
}): Promise<ApiResponse<null>> {
  try {
    const { userId } = await getCurrentIds();
    if (!userId) return { success: false, error: "User not found" };

    await connectDB();

    await AnonymousUserModel.updateOne(
      { uniqueUserId: userId },
      {
        $inc: {
          "behavior.totalClicks": behaviorData.clicks,
          "behavior.totalScrolls": behaviorData.scrolls,
          "behavior.totalTimeSpent": behaviorData.timeSpent,
        },
        $addToSet: {
          "behavior.preferredTimeToVisit": behaviorData.timeOfDay,
          "behavior.daysOfWeekActive": behaviorData.dayOfWeek,
        },
      }
    );

    return { success: true };
  } catch (error) {
    console.error("Track behavior error:", error);
    return { success: false, error: "Failed to track behavior" };
  }
}

/**
 * End session and calculate metrics
 */
export async function endSession(sessionData: {
  duration: number;
  clicks: number;
  scrolls: number;
  maxScroll: number;
}): Promise<ApiResponse<null>> {
  try {
    const { userId, sessionId } = await getCurrentIds();
    if (!userId || !sessionId)
      return { success: false, error: "User not found" };

    await connectDB();

    const user = await AnonymousUserModel.findOne({ uniqueUserId: userId });
    if (!user) return { success: false, error: "User not found" };

    const session = user.sessions.find((s) => s.sessionId === sessionId);
    if (!session) return { success: false, error: "Session not found" };

    const bounced =
      sessionData.duration < 10 && session.pagesVisited.length === 1;

    // Calculate averages
    const totalSessions = user.metadata.totalSessions;
    const newAvgDuration =
      (user.behavior.averageSessionDuration * (totalSessions - 1) +
        sessionData.duration) /
      totalSessions;

    const newPagesPerSession =
      (user.behavior.pagesPerSession * (totalSessions - 1) +
        session.pagesVisited.length) /
      totalSessions;

    await AnonymousUserModel.updateOne(
      {
        uniqueUserId: userId,
        "sessions.sessionId": sessionId,
      },
      {
        $set: {
          "sessions.$.endTime": new Date(),
          "sessions.$.duration": sessionData.duration,
          "behavior.averageSessionDuration": newAvgDuration,
          "behavior.pagesPerSession": newPagesPerSession,
          "behavior.bounceRate": bounced
            ? (user.behavior.bounceRate * (totalSessions - 1) + 100) /
              totalSessions
            : (user.behavior.bounceRate * (totalSessions - 1)) / totalSessions,
        },
      }
    );

    return { success: true };
  } catch (error) {
    console.error("End session error:", error);
    return { success: false, error: "Failed to end session" };
  }
}

/**
 * Get comprehensive user profile
 */
export async function getUserProfile() {
  try {
    const { userId } = await getCurrentIds();
    if (!userId) return { success: false, error: "User not found" };

    await connectDB();

    const user = await AnonymousUserModel.findOne({
      uniqueUserId: userId,
    }).lean();
    if (!user) return { success: false, error: "User not found in DB" };

    return {
      success: true,
      data: {
        ...user,
        _id: user._id?.toString(),
      },
    };
  } catch (error) {
    console.error("Get user profile error:", error);
    return { success: false, error: "Failed to get user profile" };
  }
}

/**
 * Get AI-powered recommendations
 */
export async function getSmartRecommendations() {
  try {
    const { userId } = await getCurrentIds();
    if (!userId) return { success: false, data: null };

    await connectDB();

    const user = await AnonymousUserModel.findOne({
      uniqueUserId: userId,
    }).lean();
    if (!user) return { success: false, data: null };

    // Top categories by interest score
    const topCategories = user.interests
      .sort((a, b) => b.interestScore - a.interestScore)
      .slice(0, 5)
      .map((c) => c.category);

    // High intent products
    const highIntentProducts = user.purchaseIntent.highIntentProducts;

    // Personality type
    const personalityType = determinePersonalityType(user);

    // Next best action
    const nextBestAction = determineNextBestAction(user);

    return {
      success: true,
      data: {
        topCategories,
        highIntentProducts,
        personalityType,
        nextBestAction,
        userSegment: user.metadata.userSegment,
        lifetimeValue: user.metadata.lifetimeValue,
      },
    };
  } catch (error) {
    console.error("Get smart recommendations error:", error);
    return { success: false, data: null };
  }
}

/**
 * Determine user personality type
 */
function determinePersonalityType(user: any): string {
  const avgTimePerView =
    user.productStats.totalProductViews > 0
      ? user.behavior.totalTimeSpent / user.productStats.totalProductViews
      : 0;

  const searchToViewRatio =
    user.productStats.totalProductViews > 0
      ? user.searchHistory.length / user.productStats.totalProductViews
      : 0;

  if (avgTimePerView > 60 && searchToViewRatio > 0.5) return "researcher";
  if (user.purchaseIntent.urgencySignals > 5) return "buyer";
  return "browser";
}

/**
 * Determine next best action
 */
function determineNextBestAction(user: any): string {
  if (user.purchaseIntent.highIntentProducts.length > 0) {
    return "show_purchase_prompt";
  }
  if (
    user.productInteractions.searchHistory.length > 5 &&
    user.engagement.totalReviewsSubmitted === 0
  ) {
    return "encourage_review";
  }
  if (user.behavior.averageSessionDuration < 30) {
    return "show_trending_products";
  }
  return "personalized_recommendations";
}
