"use client";

/**
 * Collect comprehensive device and browser information
 */
export function getDeviceInfo() {
  if (typeof window === "undefined") return null;

  const nav = window.navigator;
  const screen = window.screen;

  return {
    userAgent: nav.userAgent,
    platform: nav.platform,
    browser: getBrowserName(),
    browserVersion: getBrowserVersion(),
    screenResolution: `${screen.width}x${screen.height}`,
    colorDepth: screen.colorDepth,
    pixelRatio: window.devicePixelRatio || 1,
    touchSupport: "ontouchstart" in window || nav.maxTouchPoints > 0,
    languages: Array.from(nav.languages || [nav.language]),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timezoneOffset: new Date().getTimezoneOffset(),
  };
}

/**
 * Get browser name
 */
function getBrowserName(): string {
  const userAgent = navigator.userAgent.toLowerCase();

  if (userAgent.includes("edg/")) return "Edge";
  if (userAgent.includes("chrome")) return "Chrome";
  if (userAgent.includes("safari") && !userAgent.includes("chrome"))
    return "Safari";
  if (userAgent.includes("firefox")) return "Firefox";
  if (userAgent.includes("opera") || userAgent.includes("opr/")) return "Opera";

  return "Unknown";
}

/**
 * Get browser version
 */
function getBrowserVersion(): string {
  const userAgent = navigator.userAgent;
  const match = userAgent.match(
    /(chrome|safari|firefox|opera|edg)\/?\s*(\d+)/i
  );

  return match ? match[2] : "Unknown";
}

/**
 * Track user activity on page
 */
export class ActivityTracker {
  private startTime: number;
  private clicks: number = 0;
  private scrolls: number = 0;
  private maxScroll: number = 0;

  constructor() {
    this.startTime = Date.now();
    this.initListeners();
  }

  private initListeners() {
    // Click tracking
    document.addEventListener("click", () => {
      this.clicks++;
    });

    // Scroll tracking
    let scrollTimeout: NodeJS.Timeout;
    document.addEventListener("scroll", () => {
      this.scrolls++;

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollPercent =
          (window.scrollY / (document.body.scrollHeight - window.innerHeight)) *
          100;
        this.maxScroll = Math.max(this.maxScroll, scrollPercent);
      }, 100);
    });
  }

  getSessionData() {
    const duration = Math.floor((Date.now() - this.startTime) / 1000);

    return {
      duration,
      clicks: this.clicks,
      scrolls: this.scrolls,
      maxScroll: Math.floor(this.maxScroll),
      engaged: this.clicks > 3 || this.maxScroll > 50,
    };
  }
}

/**
 * Get location data from IP
 */
export async function getLocationData() {
  try {
    // Using ipapi.co - free tier allows 1000 requests/day
    const response = await fetch("https://ipapi.co/json/");
    const data = await response.json();

    return {
      country: data.country_name,
      countryCode: data.country_code,
      city: data.city,
      region: data.region,
      latitude: data.latitude,
      longitude: data.longitude,
      ipAddress: data.ip,
      isp: data.org,
    };
  } catch (error) {
    console.error("Location fetch error:", error);
    return null;
  }
}

/**
 * Calculate time of day preference
 */
export function getTimeOfDay(): string {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

/**
 * Get day of week (0 = Sunday, 6 = Saturday)
 */
export function getDayOfWeek(): number {
  return new Date().getDay();
}
