import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaComments, FaSignOutAlt, FaTimes } from "react-icons/fa";
import { FaBoxArchive } from "react-icons/fa6";
import { GiShoppingBag } from "react-icons/gi";
import { IoPeople, IoSettings } from "react-icons/io5";
import { MdDashboard } from "react-icons/md";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "../components/loader";

import ProductsAdminPage from "./admin/productsAdminPage";
import AddProductPage from "./admin/addProductAdminPage";
import UpdateProductPage from "./admin/updateProduct";
import OrdersPageAdmin from "./admin/ordersPageAdmin";
import OrdersReviewPageAdmin from "./admin/ordersReviewPageAdmin";
import UsersAdminPage from "./admin/usersAdminPage";
import SettingsAdminPage from "./admin/settingsAdminPage";
import DashboardPage from "./admin/dashboardPage";

export default function AdminPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [adminValidated, setAdminValidated] = useState(false);
	const [sidebarOpen, setSidebarOpen] = useState(false);

	useEffect(() => {
		const token = localStorage.getItem("token");
		if (token == null) {
			toast.error("You are not logged in");
			navigate("/login");
		} else {
			axios
				.get(import.meta.env.VITE_BACKEND_URL + "/user/", {
					headers: {
						Authorization: `Bearer ${token}`,
					},
				})
				.then((response) => {
					if (response.data.role === "admin" || response.data.role === "manager") {
						setAdminValidated(true);
					} else {
						toast.error("You are not authorized");
						navigate("/login");
					}
				})
				.catch(() => {
					toast.error("You are not authorized");
					navigate("/login");
				});
		}
	}, [navigate]);

	const handleLogout = () => {
		localStorage.removeItem("token");
		toast.success("Logged out successfully");
		navigate("/login");
	};

	const navItems = [
		{ path: "/admin", label: "Dashboard", icon: MdDashboard, exact: true },
		{ path: "/admin/products", label: "Products", icon: FaBoxArchive },
		{ path: "/admin/orders", label: "Orders", icon: GiShoppingBag },
		{ path: "/admin/reviews", label: "Reviews", icon: FaComments },
		{ path: "/admin/users", label: "Users", icon: IoPeople },
		{ path: "/admin/settings", label: "Settings", icon: IoSettings },
	];

	const isActive = (path, exact = false) => {
		if (exact) {
			return location.pathname === path || location.pathname === `${path}/`;
		}
		return location.pathname.startsWith(path);
	};

	return (
		<div className="w-full h-screen flex flex-col md:flex-row bg-slate-50/50 overflow-hidden font-sans">
			{adminValidated ? (
				<>
					{sidebarOpen && (
						<div
							className="fixed inset-0 bg-slate-900/60 z-30 md:hidden backdrop-blur-xs transition-opacity duration-300"
							onClick={() => setSidebarOpen(false)}
						/>
					)}
					<aside
						className={`fixed md:static left-0 top-0 h-full bg-slate-900 text-slate-300 shadow-xl transition-all duration-300 ease-in-out z-40 flex flex-col justify-between ${sidebarOpen ? "translate-x-0 w-[280px]" : "-translate-x-full md:translate-x-0 w-[280px]"
							} shrink-0 border-r border-slate-800`}
					>
						<div className="flex flex-col h-full">
							<div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-600/30">
										C
									</div>
									<div>
										<h1 className="text-lg font-bold text-white tracking-wide">Admin</h1>
										<p className="text-[11px] text-slate-400">Management Portal</p>
									</div>
								</div>
								<button
									onClick={() => setSidebarOpen(false)}
									className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
								>
									<FaTimes size={18} />
								</button>
							</div>
							<nav className="p-4 space-y-1.5 flex-1 overflow-y-auto">
								<div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
									Navigation
								</div>
								{navItems.map((item) => {
									const Icon = item.icon;
									const active = isActive(item.path, item.exact);
									return (
										<Link
											key={item.path}
											to={item.path}
											onClick={() => setSidebarOpen(false)}
											className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${active
												? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
												: "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
												}`}
										>
											<Icon className={`text-lg shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
											<span>{item.label}</span>
										</Link>
									);
								})}
							</nav>
							<div className="p-4 border-t border-slate-800/80 bg-slate-900/50">
								<button
									onClick={handleLogout}
									className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-slate-800/80 hover:bg-rose-600 text-slate-300 hover:text-white rounded-xl text-sm font-medium transition-all duration-200 group border border-slate-700/50 hover:border-rose-600 shadow-xs"
								>
									<FaSignOutAlt className="text-base shrink-0 group-hover:scale-110 transition-transform" />
									<span>Sign Out</span>
								</button>
							</div>
						</div>
					</aside>
					<div className="flex-1 h-full flex flex-col min-w-0 bg-slate-50/50">
						<header className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between shrink-0 shadow-2xs">
							<div className="flex items-center gap-4">
								<button
									onClick={() => setSidebarOpen(!sidebarOpen)}
									className="md:hidden p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors"
									aria-label="Toggle Navigation"
								>
									<FaBars size={20} />
								</button>
								<h2 className="text-lg font-semibold text-slate-900 tracking-tight">
									Control Center
								</h2>
							</div>

							<div className="flex items-center gap-3">
								<div className="hidden sm:flex flex-col text-right">
									<span className="text-xs font-semibold text-slate-800">Administrator</span>
									<span className="text-[10px] text-slate-400">Online</span>
								</div>
								<div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-medium text-xs">
									A
								</div>
							</div>
						</header>

						<main className="flex-1 overflow-y-auto">
							<Routes>
								<Route path="/" element={<DashboardPage />} />
								<Route path="/products" element={<ProductsAdminPage />} />
								<Route path="/newProduct" element={<AddProductPage />} />
								<Route path="/orders" element={<OrdersPageAdmin />} />
								<Route path="/reviews" element={<OrdersReviewPageAdmin />} />
								<Route path="/updateProduct" element={<UpdateProductPage />} />
								<Route path="/users" element={<UsersAdminPage />} />
								<Route path="/settings" element={<SettingsAdminPage />} />
							</Routes>
						</main>
					</div>
				</>
			) : (
				<div className="flex-1 flex justify-center items-center bg-white">
					<Loader />
				</div>
			)}
		</div>
	);
}