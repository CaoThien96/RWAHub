import { API_BASE_URL } from '@/utils/apiBase';
import { normalizeAsset } from '@/utils/apiAssets';

export async function fetchWatchlist(userId: string) {
  const response = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}/watchlist`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch watchlist');
  }
  const data = await response.json();
  const assets = Array.isArray(data?.assets) ? data.assets : [];
  return assets.map(normalizeAsset);
}

export async function addToWatchlist(userId: string, assetId: string) {
  const response = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}/watchlist/${encodeURIComponent(assetId)}`,
    { method: 'POST' }
  );
  if (!response.ok) {
    throw new Error('Failed to add to watchlist');
  }
  const data = await response.json();
  return data?.asset ? normalizeAsset(data.asset) : null;
}

export async function removeFromWatchlist(userId: string, assetId: string) {
  const response = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}/watchlist/${encodeURIComponent(assetId)}`,
    { method: 'DELETE' }
  );
  if (!response.ok) {
    throw new Error('Failed to remove from watchlist');
  }
  return true;
}
