
import { useEffect, useState } from "react";
import api from "../api/axios";

interface StatsType {
  products: number;
  users: number;
  orderdetails: number;
  totalSales: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<StatsType>({
    products: 0,
    users: 0,
    orderdetails: 0,
    totalSales: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getStats = async () => {
      try {
        const response = await api.get("/admin/dashboard-stats");
        setStats(response.data.stats);
      } catch (error) {
        console.log("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    };

    getStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800">
        Admin Dashboard
      </h1>

      <p className="mt-2 text-gray-600">
        Welcome to your admin panel!
      </p>

      {loading ? (
        <p className="mt-8 text-gray-600">Loading dashboard...</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">Products</h2>
            <p className="text-3xl font-bold mt-3 text-blue-600">
              {stats.products}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">Orders</h2>
            <p className="text-3xl font-bold mt-3 text-green-600">
              {stats.orderdetails}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">Users</h2>
            <p className="text-3xl font-bold mt-3 text-purple-600">
              {stats.users}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">Total Sales</h2>
            <p className="text-3xl font-bold mt-3 text-orange-600">
              Rs. {stats.totalSales}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}


