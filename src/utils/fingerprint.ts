"use client";

import FingerprintJS from "@fingerprintjs/fingerprintjs";

let fpPromise: Promise<any> | null = null;

/**
 * Initialize FingerprintJS (call once)
 */
export async function initFingerprint() {
  if (!fpPromise) {
    fpPromise = FingerprintJS.load();
  }
  return fpPromise;
}

/**
 * Get visitor ID (browser fingerprint)
 */
export async function getVisitorId(): Promise<string> {
  try {
    const fp = await initFingerprint();
    const result = await fp.get();
    return result.visitorId;
  } catch (error) {
    console.error("Fingerprint error:", error);
    // Fallback to random ID if FingerprintJS fails
    return `fallback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Get detailed visitor information
 */
export async function getVisitorInfo() {
  try {
    const fp = await initFingerprint();
    const result = await fp.get();

    return {
      visitorId: result.visitorId,
      confidence: result.confidence.score,
      components: {
        platform: result.components.platform?.value,
        screenResolution: result.components.screenResolution?.value,
        timezone: result.components.timezone?.value,
        language: result.components.languages?.value,
      },
    };
  } catch (error) {
    console.error("Visitor info error:", error);
    return null;
  }
}
