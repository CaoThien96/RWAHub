import { useState, useEffect, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ExternalLink, Heart } from 'lucide-react';
import { Button } from '../ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedLogo } from '../AnimatedLogo';
import { useAuthStore } from '@/store/authStore';
import { useWatchlistStore } from '@/store/watchlistStore';

// Assuming AnimatedLogoProps is defined elsewhere and includes className
interface AnimatedLogoProps {
  className?: string;
}

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, openAuthModal } = useAuthStore();
  const assetIds = useWatchlistStore((state) => state.assetIds);
  const fetchWatchlist = useWatchlistStore((state) => state.fetchWatchlist);
  const clearWatchlist = useWatchlistStore((state) => state.clear);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchWatchlist(user.id);
    } else {
      clearWatchlist();
    }
  }, [isAuthenticated, user?.id, fetchWatchlist, clearWatchlist]);

  const handleOpenAuthModal = () => {
    openAuthModal();
    setIsMobileMenuOpen(false);
  };

  const handleDashboardClick = (event: MouseEvent) => {
    if (!isAuthenticated) {
      event.preventDefault();
      handleOpenAuthModal();
    }
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      clearWatchlist();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderFavoriteCount = () => {
    if (!isAuthenticated) return null;

    return (
      <Link
        to="/marketplace?favorites=1"
        className="relative flex items-center text-neutral-600 hover:text-error-500 transition-colors"
        aria-label={`${assetIds.length} favorites`}
        title="View favorites"
      >
        <Heart size={20} className={assetIds.length > 0 ? 'fill-error-500 text-error-500' : ''} />
        {assetIds.length > 0 && (
          <span className="absolute -top-2 -right-2 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-error-500 text-white text-[10px] leading-[1.125rem] text-center font-medium">
            {assetIds.length}
          </span>
        )}
      </Link>
    );
  };

  const renderAuthButton = () => {
    if (isAuthenticated) {
      return (
        <div className="flex items-center gap-4">
          {renderFavoriteCount()}
          <Link
            to="/dashboard"
            className="text-sm text-neutral-600 hover:text-blue-600"
          >
            Dashboard
          </Link>
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2"
          >
            <LogOut size={16} />
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </Button>
        </div>
      );
    }

    return <Button onClick={handleOpenAuthModal}>Sign In</Button>;
  };

  const navItems = [
    { name: 'Marketplace', path: '/marketplace', isExternal: false },
    { name: 'Dashboard', path: '/dashboard', isExternal: false },
    { name: 'Join Waitlist', path: 'https://form.typeform.com/to/vcGRVShj', isExternal: true },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled ? 'bg-white shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <AnimatedLogo className="w-32" />
            </Link>
          </div>

          {/* Desktop Navigation - Centered */}
          <nav className="hidden md:flex flex-1 justify-center items-center">
            <div className="flex items-center gap-8">
              {navItems.map((item) =>
                item.isExternal ? (
                  <a
                    key={item.path}
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-neutral-600 hover:text-blue-600 flex items-center gap-1"
                  >
                    {item.name}
                    <ExternalLink size={14} />
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={item.path === '/dashboard' ? handleDashboardClick : undefined}
                    className={`text-sm ${
                      location.pathname === item.path
                        ? 'text-blue-600 font-medium'
                        : 'text-neutral-600 hover:text-blue-600'
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              )}
            </div>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <div className="hidden md:block">{renderAuthButton()}</div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-neutral-600 hover:text-blue-600"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t"
          >
            <div className="container-custom py-4">
              <nav className="flex flex-col gap-4 text-center">
                {navItems.map((item) =>
                  item.isExternal ? (
                    <a
                      key={item.path}
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-neutral-600 hover:text-blue-600 flex items-center gap-1 justify-center"
                    >
                      {item.name}
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={item.path === '/dashboard' ? handleDashboardClick : undefined}
                      className={`text-sm ${
                        location.pathname === item.path
                          ? 'text-blue-600 font-medium'
                          : 'text-neutral-600 hover:text-blue-600'
                      }`}
                    >
                      {item.name}
                    </Link>
                  )
                )}
                <div className="pt-4 border-t">{renderAuthButton()}</div>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
};