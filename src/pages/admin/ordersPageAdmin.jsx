import axios from "axios";
import { useEffect, useState } from "react";
import Paginator from "../../components/paginator";
import toast from "react-hot-toast";
import { BiX, BiCheckCircle, BiXCircle, BiPackage, BiCalendar, BiUser, BiPhone, BiMap, BiEnvelope } from "react-icons/bi";

export default function OrdersPageAdmin() {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(0);
	const [limit, setLimit] = useState(10);
	const [popupVisible, setPopupVisible] = useState(false);
	const [clickedOrder, setClickedOrder] = useState(null);
	const [orderStatus, setOrderStatus] = useState("pending");
	const [orderNotes, setOrderNotes] = useState("");
	const [viewMode, setViewMode] = useState("active");
	const [isSaving, setIsSaving] = useState(false);

	const fetchOrders = async () => {
		const token = localStorage.getItem("token");
		const headers = {
			Authorization: `Bearer ${token}`,
		};
		const endpoints = [
			`${import.meta.env.VITE_BACKEND_URL}/api/orders?page=${page}&limit=${limit}`,
			`${import.meta.env.VITE_BACKEND_URL}/api/orders/${page}/${limit}`,
		];

		let lastError = null;

		for (const url of endpoints) {
			try {
				const res = await axios.get(url, { headers });
				const payload = res.data ?? {};
				const ordersData = Array.isArray(payload)
					? payload
					: payload.orders ?? payload.data ?? [];
				const totalPagesValue = payload.totalPages ?? payload.total_pages ?? 1;

				setOrders(ordersData);
				setTotalPages(Number(totalPagesValue) || 1);
				setLoading(false);
				return;
			} catch (err) {
				lastError = err;
				if (err?.response?.status !== 404) {
					break;
				}
			}
		}

		console.error(lastError);
		setOrders([]);
		setTotalPages(1);
		setLoading(false);
		toast.error("Failed to load orders");
	};

	useEffect(() => {
		if (loading) {
			fetchOrders();
		}
	}, [loading, page, limit]);

	const visibleOrders = orders.filter((order) => {
		const status = (order.status ?? "").toLowerCase();
		if (viewMode === "active") {
			return !["completed", "cancelled", "rejected"].includes(status);
		}
		return true;
	});

	const handleSaveChanges = async () => {
		if (!clickedOrder) return;
		setIsSaving(true);
		try {
			await axios.put(
				`${import.meta.env.VITE_BACKEND_URL}/api/orders/${clickedOrder.orderID ?? clickedOrder.orderId ?? clickedOrder._id}`,
				{
					status: orderStatus,
					notes: orderNotes
				},
				{
					headers: {
						Authorization: `Bearer ${localStorage.getItem("token")}`,
					},
				}
			);
			toast.success("Order updated successfully");
			setPopupVisible(false);
			setLoading(true);
		} catch (err) {
			console.error(err);
			toast.error("Failed to update order");
		} finally {
			setIsSaving(false);
		}
	};

	const getStatusBadge = (status) => {
		const normalized = (status || "").toLowerCase();
		switch (normalized) {
			case "pending":
				return "bg-amber-50 text-amber-700 border-amber-200";
			case "approved":
				return "bg-blue-50 text-blue-700 border-blue-200";
			case "completed":
				return "bg-emerald-50 text-emerald-700 border-emerald-200";
			case "rejected":
			case "cancelled":
				return "bg-rose-50 text-rose-700 border-rose-200";
			default:
				return "bg-neutral-100 text-neutral-600 border-neutral-200";
		}
	};

	return (
		<div className="w-full min-h-screen bg-[#F9FAFB] p-4 sm:p-8 flex flex-col justify-between text-neutral-800">
			<div>
				{/* Top Header */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
					<div>
						<h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
							Orders <span className="text-[#E1743C]">Management</span>
						</h2>
						<p className="text-sm text-neutral-500 mt-0.5">
							Track, update, and manage incoming customer orders.
						</p>
					</div>

					{/* View Filter Switcher */}
					<div className="flex items-center p-1 bg-neutral-200/60 rounded-xl w-fit">
						<button
							className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === "active"
									? "bg-white text-neutral-900 shadow-sm"
									: "text-neutral-600 hover:text-neutral-900"
								}`}
							onClick={() => setViewMode("active")}
						>
							Active Orders
						</button>
						<button
							className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === "all"
									? "bg-white text-neutral-900 shadow-sm"
									: "text-neutral-600 hover:text-neutral-900"
								}`}
							onClick={() => setViewMode("all")}
						>
							All Orders
						</button>
					</div>
				</div>

				{/* Table Section */}
				<div className="bg-white border border-neutral-200/80 rounded-2xl shadow-sm overflow-hidden mb-6">
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse text-sm">
							<thead>
								<tr className="bg-neutral-50 border-b border-neutral-200/80 text-neutral-500 font-semibold text-xs uppercase tracking-wider">
									<th className="py-3.5 px-4">Order ID</th>
									<th className="py-3.5 px-4">Customer</th>
									<th className="py-3.5 px-4">Address</th>
									<th className="py-3.5 px-4">Phone</th>
									<th className="py-3.5 px-4">Status</th>
									<th className="py-3.5 px-4">Date</th>
									<th className="py-3.5 px-4 text-right">Total (LKR)</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-neutral-100">
								{visibleOrders.length > 0 ? (
									visibleOrders.map((order, index) => {
										const orderId = order.orderID ?? order.orderId ?? order._id ?? index + 1;
										return (
											<tr
												key={orderId}
												className="hover:bg-neutral-50/80 cursor-pointer transition-colors"
												onClick={() => {
													setOrderStatus(order.status || "pending");
													setOrderNotes(order.notes || "");
													setClickedOrder(order);
													setPopupVisible(true);
												}}
											>
												<td className="py-3.5 px-4 font-mono font-medium text-neutral-900">
													#{orderId}
												</td>
												<td className="py-3.5 px-4">
													<div className="font-semibold text-neutral-800">{order.name || "N/A"}</div>
													<div className="text-xs text-neutral-400">{order.email || "-"}</div>
												</td>
												<td className="py-3.5 px-4 text-neutral-600 max-w-[200px] truncate">
													{order.address || "N/A"}
												</td>
												<td className="py-3.5 px-4 text-neutral-600">
													{order.phone || "N/A"}
												</td>
												<td className="py-3.5 px-4">
													<span
														className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadge(
															order.status
														)}`}
													>
														{order.status || "Pending"}
													</span>
												</td>
												<td className="py-3.5 px-4 text-neutral-500 text-xs">
													{order.date ? new Date(order.date).toLocaleDateString() : "-"}
												</td>
												<td className="py-3.5 px-4 text-right font-bold text-neutral-900">
													{(order.total ?? 0).toLocaleString("en-US", {
														minimumFractionDigits: 2,
														maximumFractionDigits: 2,
													})}
												</td>
											</tr>
										);
									})
								) : (
									<tr>
										<td colSpan="7" className="py-12 text-center text-neutral-400">
											<BiPackage size={36} className="mx-auto mb-2 opacity-40" />
											No orders found for this view.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>
			</div>

			{/* Modal Popup */}
			{popupVisible && clickedOrder && (
				<div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fade-in">
					<div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden flex flex-col max-h-[90vh]">

						{/* Modal Header */}
						<div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
							<div>
								<h3 className="text-lg font-bold text-neutral-900">
									Order Details <span className="font-mono font-normal text-neutral-400">#{clickedOrder.orderID ?? clickedOrder.orderId ?? clickedOrder._id}</span>
								</h3>
								<p className="text-xs text-neutral-500">
									Placed on {clickedOrder.date ? new Date(clickedOrder.date).toLocaleString() : "N/A"}
								</p>
							</div>
							<button
								onClick={() => setPopupVisible(false)}
								className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition"
							>
								<BiX size={22} />
							</button>
						</div>

						{/* Modal Scrollable Content */}
						<div className="p-6 overflow-y-auto space-y-6 text-sm text-neutral-700">

							{/* Customer Details Grid */}
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-50/70 p-4 rounded-xl border border-neutral-100">
								<div className="flex items-start gap-2.5">
									<BiUser size={18} className="text-[#E1743C] mt-0.5 shrink-0" />
									<div>
										<p className="text-xs font-semibold text-neutral-400 uppercase">Customer</p>
										<p className="font-semibold text-neutral-800">{clickedOrder.name}</p>
									</div>
								</div>
								<div className="flex items-start gap-2.5">
									<BiEnvelope size={18} className="text-[#E1743C] mt-0.5 shrink-0" />
									<div>
										<p className="text-xs font-semibold text-neutral-400 uppercase">Email</p>
										<p className="text-neutral-800">{clickedOrder.email || "N/A"}</p>
									</div>
								</div>
								<div className="flex items-start gap-2.5">
									<BiPhone size={18} className="text-[#E1743C] mt-0.5 shrink-0" />
									<div>
										<p className="text-xs font-semibold text-neutral-400 uppercase">Phone</p>
										<p className="text-neutral-800">{clickedOrder.phone || "N/A"}</p>
									</div>
								</div>
								<div className="flex items-start gap-2.5">
									<BiMap size={18} className="text-[#E1743C] mt-0.5 shrink-0" />
									<div>
										<p className="text-xs font-semibold text-neutral-400 uppercase">Address</p>
										<p className="text-neutral-800">{clickedOrder.address || "N/A"}</p>
									</div>
								</div>
							</div>

							{/* Status and Quick Action Controls */}
							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
										Update Order Status
									</label>
									<select
										className="px-3 py-1.5 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C]"
										value={orderStatus}
										onChange={(e) => setOrderStatus(e.target.value)}
									>
										<option value="pending">Pending</option>
										<option value="approved">Approved</option>
										<option value="rejected">Rejected</option>
										<option value="completed">Completed</option>
										<option value="cancelled">Cancelled</option>
									</select>
								</div>

								{/* Quick Action Preset Buttons */}
								<div className="grid grid-cols-3 gap-2">
									<button
										type="button"
										onClick={() => setOrderStatus("approved")}
										className="py-2 px-3 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1"
									>
										<BiCheckCircle size={16} /> Approve
									</button>
									<button
										type="button"
										onClick={() => setOrderStatus("rejected")}
										className="py-2 px-3 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1"
									>
										<BiXCircle size={16} /> Reject
									</button>
									<button
										type="button"
										onClick={() => setOrderStatus("completed")}
										className="py-2 px-3 border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1"
									>
										<BiCheckCircle size={16} /> Complete
									</button>
								</div>
							</div>

							{/* Notes Input */}
							<div className="space-y-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
									Order Notes
								</label>
								<textarea
									rows="2"
									className="w-full border border-neutral-300 rounded-xl p-3 text-sm focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition"
									placeholder="Add internal notes or delivery tracking info..."
									value={orderNotes}
									onChange={(e) => setOrderNotes(e.target.value)}
								></textarea>
							</div>

							{/* Purchased Items List */}
							<div>
								<h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
									Ordered Items
								</h4>
								<div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
									{(clickedOrder.items ?? []).map((item, index) => (
										<div
											key={item._id || index}
											className="flex items-center justify-between border border-neutral-200/80 p-3 rounded-xl bg-white"
										>
											<div className="flex items-center gap-3">
												<img
													src={item.image || "https://via.placeholder.com/60"}
													alt={item.name}
													className="w-12 h-12 object-cover rounded-lg border border-neutral-200"
												/>
												<div>
													<p className="font-semibold text-neutral-800 text-sm">{item.name}</p>
													<p className="text-xs text-neutral-500">
														Qty: <span className="font-medium text-neutral-700">{item.qty}</span> × LKR {item.price?.toLocaleString()}
													</p>
												</div>
											</div>
											<p className="font-bold text-neutral-900 text-sm">
												LKR {((item.qty || 1) * (item.price || 0)).toLocaleString("en-US", {
													minimumFractionDigits: 2,
													maximumFractionDigits: 2,
												})}
											</p>
										</div>
									))}
								</div>
							</div>
						</div>

						{/* Modal Footer */}
						<div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between bg-neutral-50/50">
							<div>
								<span className="text-xs text-neutral-400 block uppercase font-bold">Total Amount</span>
								<span className="text-lg font-bold text-neutral-900">
									LKR {(clickedOrder.total ?? 0).toLocaleString("en-US", {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
								</span>
							</div>

							<div className="flex items-center gap-3">
								<button
									onClick={() => setPopupVisible(false)}
									className="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-100 rounded-xl text-sm font-semibold transition"
								>
									Close
								</button>
								{(orderStatus !== clickedOrder.status || orderNotes !== clickedOrder.notes) && (
									<button
										onClick={handleSaveChanges}
										disabled={isSaving}
										className="px-5 py-2 bg-[#E1743C] hover:bg-[#c9632e] text-white rounded-xl text-sm font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-2"
									>
										{isSaving ? "Saving..." : "Save Changes"}
									</button>
								)}
							</div>
						</div>

					</div>
				</div>
			)}

			{/* Pagination */}
			<div className="mt-4">
				<Paginator
					currentPage={page}
					totalPages={totalPages}
					setCurrentPage={setPage}
					limit={limit}
					setLimit={setLimit}
					setLoading={setLoading}
				/>
			</div>
		</div>
	);
}