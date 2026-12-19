import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Leaf, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/30 ${
      isActive
        ? 'bg-emerald-50 text-[#15803D] font-semibold border border-emerald-200/80 shadow-2xs'
        : 'text-gray-600 hover:text-[#15803D] hover:bg-emerald-50/60'
    }`;

  return (
    <header className="no-print w-full bg-white/85 backdrop-blur-md border-b border-gray-200/70 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group focus:outline-none">
          <div className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center shadow-xs group-hover:bg-[#166534] group-hover:scale-105 transition-all duration-200">
            <Leaf className="w-4 h-4 group-hover:-rotate-12 transition-transform duration-200" />
          </div>
          <span className="font-bold text-lg tracking-tight text-gray-900">
            EcoPulse <span className="text-[#15803D]">AI</span>
          </span>
        </Link>

        {/* Desktop Nav: Calculator & History only after login */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/audit" className={navLinkClass}>
                Calculator
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                My History
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <>
              <span className="text-xs font-medium text-gray-600 px-2.5 py-1.5 rounded-lg bg-gray-100">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:text-red-600 hover:bg-red-50 hover:border-red-200 border border-gray-200 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-[#15803D] hover:bg-emerald-50/60 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#15803D] hover:bg-[#166534] text-white shadow-xs transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-2">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/audit" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Calculator
                </NavLink>
                <NavLink to="/history" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  My History
                </NavLink>
              </>
            )}
          </div>
          <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 border border-red-200"
              >
                Logout ({user?.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-sm font-semibold bg-[#15803D] text-white"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
