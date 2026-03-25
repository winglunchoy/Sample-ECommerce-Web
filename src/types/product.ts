export interface Variation {
  asin: string;
  value: string;
  image: string;
  isSelected: boolean;
}

export interface ProductListItem {
  asin: string;
  title: string;
  price: string | null;
  original_price: string | null;
  imageUrl: string;
  rating: string | null;
  numberOfRating: number;
  numberOfSales: string | null;
  productAvailability: string | null;
}

export interface ProductDetail {
  asin: string;
  title: string;
  price: string | null;
  originalPrice: string | null;
  rating: string | null;
  numberOfRating: number;
  images: string[];
  productAvailability: string | null;
  infos: string[];
  desc: string | null;
  ratingDistribution: Record<string, number>;
  details: Record<string, string>;
  variations: Record<string, Variation[]>;
}

export interface PagedResult<T> {
  items: T[];
  hasNextPage: boolean;
  page: number;
}
