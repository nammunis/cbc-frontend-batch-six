import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/loader";
import { FaHourglassHalf, FaCheckCircle, FaUsers, FaDollarSign } from "react-icons/fa";

export default function DashboardPage() {
    const [stats, setStats] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        const fetchDashboardData = async () => {
            try {
                const res = await axios.get(
                    import.meta.env.VITE_BACKEND_URL + "/api/dashboard/stats",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                setStats(res.data.statistics);
                setRecentOrders(res.data.recentOrders || []);
                setIsLoading(false);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
                toast.error("Failed to fetch dashboard data");
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    return (
        <div className="w-full min-h-screen bg-neutral-50 text-neutral-900 p-4 sm:p-6 md:p-8 overflow-y-auto">
            {isLoading ? (
                <Loader />
            ) : (
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 mb-1">
                            Dashboard <span className="text-[#E1743C]">Overview</span>
                        </h1>
                        <p className="text-neutral-500 text-base sm:text-lg">
                            Welcome back! Here is what's happening with your store today.
                        </p>
                    </div>

                    {/* Statistics Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                        {/* Pending Orders Card */}
                        <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-neutral-500 text-xs font-semibold uppercase tracking-wider mb-1">
                                        Pending Orders
                                    </p>
                                    <p className="text-3xl font-bold text-amber-600">
                                        {stats?.pendingOrders || 0}
                                    </p>
                                </div>
                                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-100">
                                    <FaHourglassHalf className="text-amber-600 text-2xl" />
                                </div>
                            </div>
                        </div>

                        {/* Completed Orders Card */}
                        <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-neutral-500 text-xs font-semibold uppercase tracking-wider mb-1">
                                        Completed Orders
                                    </p>
                                    <p className="text-3xl font-bold text-emerald-600">
                                        {stats?.completedOrders || 0}
                                    </p>
                                </div>
                                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-100">
                                    <FaCheckCircle className="text-emerald-600 text-2xl" />
                                </div>
                            </div>
                        </div>

                        {/* Active Customers Card */}
                        <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-neutral-500 text-xs font-semibold uppercase tracking-wider mb-1">
                                        Active Customers
                                    </p>
                                    <p className="text-3xl font-bold text-indigo-600">
                                        {stats?.activeCustomers || 0}
                                    </p>
                                </div>
                                <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-100">
                                    <FaUsers className="text-indigo-600 text-2xl" />
                                </div>
                            </div>
                        </div>

                        {/* Total Revenue Card */}
                        <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-neutral-500 text-xs font-semibold uppercase tracking-wider mb-1">
                                        Total Revenue
                                    </p>
                                    <p className="text-2xl font-bold text-[#E1743C]">
                                        LKR {stats?.totalRevenue?.toLocaleString() || 0}
                                    </p>
                                </div>
                                <div className="bg-[#E1743C]/10 p-3.5 rounded-xl border border-[#E1743C]/20">
                                    <FaDollarSign className="text-[#E1743C] text-2xl" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Orders Section */}
                    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-100">
                            <h2 className="text-xl font-bold text-neutral-900">
                                Recent Orders
                            </h2>
                        </div>

                        {recentOrders.length === 0 ? (
                            <div className="text-center py-12 bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                                <p className="text-neutral-600 font-medium mb-1">No orders yet</p>
                                <p className="text-neutral-400 text-sm">New incoming orders will appear here automatically.</p>
                            </div>
                        ) : (
                            <>
                                {/* Mobile: Card View */}
                                <div className="md:hidden space-y-4">
                                    {recentOrders.map((order, index) => (
                                        <div
                                            key={order._id || index}
                                            className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 hover:border-neutral-300 transition duration-200"
                                        >
                                            <div className="mb-3 pb-3 border-b border-neutral-200 flex justify-between items-center">
                                                <div>
                                                    <p className="text-[10px] uppercase font-bold text-neutral-400">Order ID</p>
                                                    <p className="font-bold text-neutral-900 text-sm">{order.orderId}</p>
                                                </div>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${order.status === "pending"
                                                        ? "bg-amber-100 text-amber-800"
                                                        : order.status === "active"
                                                            ? "bg-blue-100 text-blue-800"
                                                            : order.status === "completed"
                                                                ? "bg-emerald-100 text-emerald-800"
                                                                : "bg-neutral-200 text-neutral-700"
                                                    }`}>
                                                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5">Customer</p>
                                                    <p className="font-semibold text-neutral-800 text-sm truncate">{order.name}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5">Items</p>
                                                    <p className="font-semibold text-neutral-800 text-sm">{order.items?.length || 0}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5">Total</p>
                                                    <p className="font-bold text-[#E1743C] text-sm">LKR {order.total?.toLocaleString() || 0}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5">Date</p>
                                                    <p className="font-medium text-xs text-neutral-600">{new Date(order.date).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Desktop: Table View */}
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-neutral-200 text-neutral-400 text-xs uppercase font-semibold tracking-wider">
                                                <th className="py-3 px-4">Order ID</th>
                                                <th className="py-3 px-4">Customer</th>
                                                <th className="py-3 px-4">Email</th>
                                                <th className="py-3 px-4">Items</th>
                                                <th className="py-3 px-4">Total</th>
                                                <th className="py-3 px-4">Date</th>
                                                <th className="py-3 px-4 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-100 text-sm">
                                            {recentOrders.map((order, index) => (
                                                <tr key={order._id || index} className="hover:bg-neutral-50/80 transition-colors duration-150">
                                                    <td className="py-4 px-4 font-bold text-neutral-900">{order.orderId}</td>
                                                    <td className="py-4 px-4 text-neutral-800 font-medium">{order.name}</td>
                                                    <td className="py-4 px-4 text-neutral-500">{order.email}</td>
                                                    <td className="py-4 px-4 text-neutral-700">{order.items?.length || 0}</td>
                                                    <td className="py-4 px-4 font-bold text-neutral-900">LKR {order.total?.toLocaleString() || 0}</td>
                                                    <td className="py-4 px-4 text-neutral-500">{new Date(order.date).toLocaleDateString()}</td>
                                                    <td className="py-4 px-4 text-right">
                                                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${order.status === "pending"
                                                                ? "bg-amber-100 text-amber-800"
                                                                : order.status === "active"
                                                                    ? "bg-blue-100 text-blue-800"
                                                                    : order.status === "completed"
                                                                        ? "bg-emerald-100 text-emerald-800"
                                                                        : "bg-neutral-200 text-neutral-700"
                                                            }`}>
                                                            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}