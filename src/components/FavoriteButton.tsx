import React from 'react';
import { Heart } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useWatchlistStore } from '@/store/watchlistStore';

interface FavoriteButtonProps {
  assetId: string;
  variant?: 'icon' | 'labeled';
  className?: string;
}

export const FavoriteButton = ({
  assetId,
  variant = 'labeled',
  className = '',
}: FavoriteButtonProps) => {
  const { isAuthenticated, user, openAuthModal } = useAuthStore();
  const isFavorited = useWatchlistStore((state) => state.isFavorited(assetId));
  const toggleFavorite = useWatchlistStore((state) => state.toggleFavorite);

  const handleClick = async (event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    if (!isAuthenticated || !user) {
      openAuthModal();
      return;
    }
    try {
      await toggleFavorite(user.id, assetId);
    } catch {
      // Error is stored in watchlistStore
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        onClick={handleClick}
        className={className}
      >
        <Heart
          size={18}
          className={isFavorited ? 'fill-error-500 text-error-500' : ''}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isFavorited}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
        isFavorited
          ? 'border-error-200 bg-error-50 text-error-600 hover:bg-error-100'
          : 'border-neutral-200 bg-white text-neutral-700 hover:border-error-300 hover:text-error-500'
      } ${className}`}
    >
      <Heart
        size={16}
        className={isFavorited ? 'fill-error-500 text-error-500' : ''}
      />
      {isFavorited ? 'Saved' : 'Save'}
    </button>
  );
};
