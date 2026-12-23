const PLACE_ID = "ChIJBWiZm6tWKhMRfu32dauQp9E";
import { GOOGLE_PLACES_API_KEY as API_KEY } from "./bookingConfig.mjs";

export default async function getReviews() {
  if (!API_KEY) return [];
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?placeid=${PLACE_ID}&fields=name,rating,reviews&key=${API_KEY}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await res.json();

    // Check if data.result and data.result.reviews exist
    if (data.result && data.result.reviews) {
      return data.result.reviews;
    } else {
      return [];
    }
  } catch (error) {
    console.error("Error fetching reviews", error);
    return [];
  }
}
