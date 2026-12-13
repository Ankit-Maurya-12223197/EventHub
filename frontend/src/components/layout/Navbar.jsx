import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Ticket,
  Menu,
  X,
  UserCircle,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium
   transition-colors ${
     isActive
       ? "bg-primary-50 text-primary-600"
       : "text-slate-600 hover:text-primary-600"
   }`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const links = [
    { label: "Home", path: "/" },
    { label: "Events", path: "/events" },
  ];

  if (isAuthenticated) {
    links.push({
      label: "My Bookings",
      path: "/my-bookings",
    });
  }

  if (isAdmin) {
    links.push({
      label: "Admin",
      path: "/admin",
    });
  }

  function handleLogout() {
    logout();
    setMenuOpen(false);

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  }

  function renderAuthActions() {
    if (loading) {
      return (
        <span className="text-sm text-slate-400">
          Loading...
        </span>
      );
    }

    if (isAuthenticated) {
      return (
        <>
          <div className="flex items-center gap-2">
            <UserCircle
              size={26}
              className="text-primary-600"
            />

            <div>
              <p className="max-w-32 truncate text-sm font-semibold">
                {user.name}
              </p>

              {isAdmin && (
                <p className="flex items-center gap-1 text-xs text-primary-600">
                  <ShieldCheck size={12} />
                  Administrator
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="
              flex items-center justify-center
              gap-2 rounded-lg border
              border-slate-200 px-3 py-2
              text-sm font-medium text-slate-600
              hover:border-red-200 hover:bg-red-50
              hover:text-red-600
            "
          >
            <LogOut size={16} />
            Logout
          </button>
        </>
      );
    }

    return (
      <>
        <Link
          to="/login"
          onClick={() => setMenuOpen(false)}
          className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-600"
        >
          Login
        </Link>

        <Link
          to="/register"
          onClick={() => setMenuOpen(false)}
          className="rounded-lg bg-primary-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-primary-700"
        >
          Sign Up
        </Link>
      </>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2"
        >
          <div className="rounded-lg bg-primary-600 p-2 text-white">
            <Ticket size={22} />
          </div>

          <span className="text-xl font-bold">
            Event
            <span className="text-primary-600">
              Hub
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={navLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop authentication */}
        <div className="hidden items-center gap-3 md:flex">
          {renderAuthActions()}
        </div>

        {/* Mobile menu */}
        <button
          type="button"
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 md:hidden"
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="space-y-2 border-t border-slate-200 p-4 md:hidden"
        >
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={(state) =>
                `block ${navLinkClass(state)}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            {renderAuthActions()}
          </div>
        </div>
      )}
    </header>
  );
}