import { useState } from 'react';
import { Menu, X, Home } from 'lucide-react';
import { useScrollTo } from '@/hooks/use-scroll';
import { Link, useLocation } from 'wouter';
import nkfLogo from '@assets/NKF_1753966911477.png';

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollToSection } = useScrollTo();
  const [location] = useLocation();

  const handleNavClick = (sectionId: string) => {
    if (location !== '/') {
      // If not on homepage, navigate home first then scroll
      window.location.href = `/#${sectionId}`;
    } else {
      scrollToSection(sectionId);
    }
    setMobileMenuOpen(false);
  };

  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'Events', id: 'events' },
    { label: 'Athletes', id: 'athletes' },
    { label: 'Rankings', id: 'rankings' },
    { label: 'Governance', id: 'governance' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 nav-sticky border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <Link href="/" className="flex items-center space-x-4 hover:opacity-80 transition-opacity">
            <div className="relative">
              <div className="w-14 h-14 rounded-full overflow-hidden shadow-lg ring-2 ring-white border-2 border-gray-200">
                <img 
                  src={nkfLogo} 
                  alt="NKF Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Namibia Karate Federation</h1>
              <p className="text-xs text-gray-600">Excellence in Martial Arts</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {location !== '/' && (
              <Link 
                href="/"
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
            )}
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                {item.label}
              </button>
            ))}
            <div className="flex items-center space-x-2 ml-4 border-l border-gray-300 pl-4">
              <Link 
                href="/register/athlete"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Register Athlete
              </Link>
              <Link 
                href="/register/event"
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Register Event
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-600"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-2 space-y-1">
            {location !== '/' && (
              <Link 
                href="/"
                className="flex items-center space-x-2 w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
            )}
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 font-medium"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 mt-2 border-t border-gray-200 space-y-2">
              <Link 
                href="/register/athlete"
                className="block w-full text-center bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Register Athlete
              </Link>
              <Link 
                href="/register/event"
                className="block w-full text-center bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Register for Events
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
