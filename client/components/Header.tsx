import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { ShoppingCart, LogOut, LayoutDashboard } from "lucide-react";
import { isAuthenticated, logout } from "@/lib/auth";
import { useState } from "react";

interface HeaderProps {
  cartCount?: number;
}

export default function Header({ cartCount = 0 }: HeaderProps) {
  const navigate = useNavigate();
  const [isAdmin] = useState(isAuthenticated());

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">RH</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">RetailHub</h1>
        </Link>

        <nav className="flex items-center gap-4">
          {isAdmin ? (
            <>
              <Link to="/admin" className="text-gray-600 hover:text-gray-900">
                <LayoutDashboard className="w-6 h-6" />
              </Link>
              <Button variant="ghost" onClick={handleLogout} size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/cart" className="relative">
                <Button variant="ghost" size="sm" className="relative">
                  <ShoppingCart className="w-6 h-6" />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link to="/admin/login">
                <Button variant="outline" size="sm">
                  Admin
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
