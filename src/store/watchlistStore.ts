import { create } from 'zustand';
import {
  fetchWatchlist as fetchWatchlistApi,
  addToWatchlist as addToWatchlistApi,
  removeFromWatchlist as removeFromWatchlistApi,
} from '@/utils/apiWatchlist';

interface WatchlistState {
  assetIds: string[];
  loading: boolean;
  error: string | null;
  fetchWatchlist: (userId: string) => Promise<void>;
  addFavorite: (userId: string, assetId: string) => Promise<void>;
  removeFavorite: (userId: string, assetId: string) => Promise<void>;
  toggleFavorite: (userId: string, assetId: string) => Promise<void>;
  isFavorited: (assetId: string) => boolean;
  clear: () => void;
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  assetIds: [],
  loading: false,
  error: null,

  fetchWatchlist: async (userId) => {
    set({ loading: true, error: null });
    try {
      const assets = await fetchWatchlistApi(userId);
      set({ assetIds: assets.map((asset) => asset.id), loading: false });
    } catch (error) {
      set({
        error: (error as Error).message,
        loading: false,
      });
    }
  },

  addFavorite: async (userId, assetId) => {
    set({ loading: true, error: null });
    try {
      await addToWatchlistApi(userId, assetId);
      set((state) => ({
        assetIds: state.assetIds.includes(assetId)
          ? state.assetIds
          : [...state.assetIds, assetId],
        loading: false,
      }));
    } catch (error) {
      set({
        error: (error as Error).message,
        loading: false,
      });
      throw error;
    }
  },

  removeFavorite: async (userId, assetId) => {
    set({ loading: true, error: null });
    try {
      await removeFromWatchlistApi(userId, assetId);
      set((state) => ({
        assetIds: state.assetIds.filter((id) => id !== assetId),
        loading: false,
      }));
    } catch (error) {
      set({
        error: (error as Error).message,
        loading: false,
      });
      throw error;
    }
  },

  toggleFavorite: async (userId, assetId) => {
    const { isFavorited, addFavorite, removeFavorite } = get();
    if (isFavorited(assetId)) {
      await removeFavorite(userId, assetId);
    } else {
      await addFavorite(userId, assetId);
    }
  },

  isFavorited: (assetId) => get().assetIds.includes(assetId),

  clear: () => set({ assetIds: [], loading: false, error: null }),
}));
