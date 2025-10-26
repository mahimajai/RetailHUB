import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { isAuthenticated, logout, getAuthEmail } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  AlertTriangle,
  LogOut,
  Plus,
} from "lucide-react";
import { DashboardStats } from "@shared/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const email = getAuthEmail();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/admin/login");
      return;
    }

    fetchStats();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/dashboard/stats");

      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }

      const data = await response.json();
      if (data && typeof data.todayOrders === 'number') {
        setStats(data);
      } else {
        throw new Error("Invalid stats data");
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({
        todayOrders: 0,
        todayRevenue: 0,
        lowStockProducts: 0,
      });
      toast({
        title: "Error",
        description: "Failed to load dashboard stats. Make sure MongoDB is connected.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Success",
      description: "Logged out successfully",
    });
    navigate("/");
  };

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">RetailHub Admin</h1>
            <p className="text-sm text-gray-600">{email}</p>
          </div>

          <Button variant="ghost" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button
            onClick={() => navigate("/admin/products")}
            className="h-12 justify-start"
            variant="outline"
          >
            <Package className="w-5 h-5 mr-2" />
            Manage Products
          </Button>
          <Button
            onClick={() => navigate("/admin/orders")}
            className="h-12 justify-start"
            variant="outline"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Manage Orders
          </Button>
        </div>

        {/* Dashboard Stats */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Today's Orders */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Today's Orders</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.todayOrders}
                  </p>
                </div>
                <ShoppingCart className="w-12 h-12 text-blue-600 opacity-20" />
              </div>
            </div>

            {/* Today's Revenue */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Today's Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${stats.todayRevenue.toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-green-600 opacity-20" />
              </div>
            </div>

            {/* Low Stock Products */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">
                    Low Stock Products
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.lowStockProducts}
                  </p>
                </div>
                <AlertTriangle className="w-12 h-12 text-orange-600 opacity-20" />
              </div>
            </div>
          </div>
        ) : null}

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={() => navigate("/admin/products/create")}
              className="h-12"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New Product
            </Button>
            <Button
              onClick={() => navigate("/admin/orders")}
              variant="outline"
              className="h-12"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              View All Orders
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
