import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart(); // ✅ cartCount use karo
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Home" },
    { to: "/menu", label: "Menu" },
    { to: "/contact", label: "Contact" },
    ...(user ? [{ to: "/orders", label: "My Orders" }] : []),
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
    setOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: 15 }}
            className="bg-gradient-to-br from-primary-500 to-primary-700 p-2.5 rounded-xl shadow-lg shadow-primary-500/30"
          >
            <UtensilsCrossed className="text-white" size={22} />
          </motion.div>
          <span className="text-2xl font-display font-extrabold text-gray-900">
            Spice<span className="text-primary-600">House</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link key={l.to} to={l.to}>
              <motion.span
                whileHover={{ scale: 1.05 }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  location.pathname === l.to
                    ? "text-primary-600 bg-primary-50"
                    : "text-gray-700 hover:text-primary-600"
                }`}
              >
                {l.label}
              </motion.span>
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/cart" className="relative group">
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="p-2.5 rounded-xl bg-gray-100 hover:bg-primary-100 transition"
            >
              <ShoppingCart
                size={20}
                className="text-gray-700 group-hover:text-primary-600"
              />
            </motion.div>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold shadow-lg ring-2 ring-white"
              >
                {cartCount}
              </motion.span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right">
                <p className="text-xs text-gray-500">Welcome</p>
                <p className="text-sm font-bold text-gray-900">
                  {user.name.split(" ")[0]}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary flex items-center gap-2 text-sm py-2.5"
              >
                <User size={16} /> Login
              </motion.button>
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 relative"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
          {!open && cartCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-gray-100 bg-white"
          >
            <div className="px-6 py-4 space-y-2">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to="/cart"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-4 py-3 font-semibold text-gray-700"
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart size={18} /> Cart
                </span>
                {cartCount > 0 && (
                  <span className="bg-red-500 text-white text-xs min-w-[22px] h-[22px] rounded-full flex items-center justify-center font-bold px-1.5">
                    {cartCount}
                  </span>
                )}
              </Link>
              {user ? (
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 font-semibold text-red-600"
                >
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-primary-600 font-bold"
                >
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
