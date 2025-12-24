// Product Types
export interface Product {
  _id?: string;
  id: string;
  title: string;
  imageUrl: string;
  thumbnail: string;
  contextUrl?: string;
  width?: number;
  height?: number;
  searchCount: number;
  addedAt: Date;
  lastSearchedAt: Date;
}

// Review Types
export interface Review {
  _id?: string;
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  imageUrl: string; // ImgBB uploaded image
  date: string;
  timestamp: Date;
  isVerified: boolean;
}

// Search History Types
export interface SearchHistory {
  _id?: string;
  query: string;
  searchCount: number;
  lastSearched: Date;
}

// Google Search Result
export interface GoogleSearchItem {
  title: string;
  link: string;
  image: {
    thumbnailLink: string;
    contextLink: string;
    width: number;
    height: number;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Suggestion Type
export interface Suggestion {
  text: string;
  type: "history" | "database" | "ai";
}
