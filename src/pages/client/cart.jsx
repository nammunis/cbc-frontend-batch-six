import { useState } from "react";
import { addToCart, getCart, getTotal } from "../../utils/cart";
import { TbTrash } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { BiArrowBack } from "react-icons/bi";

export default function CartPage() {
	const [cart, setCart] = useState(getCart());
	const navigate = useNavigate();

	return (
		<div className="w-full min-h-screen bg-white text-neutral-900 px-4 sm:px-8 lg:px-16 py-8">
			<div className="max-w-6xl mx-auto">
				<button
					onClick={() => navigate("/products")}
					className="flex items-center gap-2 text-neutral-600 hover:text-[#E1743C] transition mb-8 group"
				>
					<BiArrowBack size={20} className="group-hover:-translate-x-1 transition-transform" />
					<span className="font-semibold text-sm sm:text-base">Continue Shopping</span>
				</button>

				<h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 mb-8">
					Shopping <span className="text-[#E1743C]">Cart</span>
				</h1>

				{cart.length === 0 ? (
					<div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center my-8">
						<p className="text-xl sm:text-2xl font-semibold text-neutral-700 mb-6">
							Your cart is empty
						</p>
						<button
							onClick={() => navigate("/products")}
							className="bg-[#E1743C] hover:bg-[#c9632e] text-white font-bold py-3 px-8 rounded-xl transition shadow-sm"
						>
							Start Shopping
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						<div className="lg:col-span-2 space-y-4">
							{cart.map((item) => (
								<div
									key={item.productId}
									className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm hover:shadow-md transition duration-300"
								>
									{/* Product Image */}
									<img
										src={item.image}
										alt={item.name}
										className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl bg-neutral-100 border border-neutral-100"
									/>
									<div className="flex-1">
										<h3 className="text-lg sm:text-xl font-bold text-neutral-900 mb-1">
											{item.name}
										</h3>
										<p className="text-neutral-500 text-sm mb-4">
											LKR {item.price.toLocaleString("en-US", {
												minimumFractionDigits: 2,
												maximumFractionDigits: 2,
											})} each
										</p>
										<div className="flex items-center gap-3 bg-neutral-100 border border-neutral-200 w-fit px-3 py-1.5 rounded-xl">
											<button
												onClick={() => {
													addToCart(item, -1);
													setCart(getCart());
												}}
												className="font-bold text-[#E1743C] hover:text-[#c9632e] text-xl transition"
											>
												−
											</button>
											<span className="font-semibold text-neutral-800 text-base min-w-[28px] text-center">
												{item.quantity}
											</span>
											<button
												onClick={() => {
													addToCart(item, 1);
													setCart(getCart());
												}}
												className="font-bold text-[#E1743C] hover:text-[#c9632e] text-xl transition"
											>
												+
											</button>
										</div>
									</div>
									<div className="flex flex-col items-end justify-between sm:h-28 w-full sm:w-auto">
										<div className="text-right">
											<p className="text-neutral-400 text-xs uppercase font-medium mb-1">Subtotal</p>
											<p className="text-xl font-bold text-neutral-900">
												LKR {(item.quantity * item.price).toLocaleString("en-US", {
													minimumFractionDigits: 2,
													maximumFractionDigits: 2,
												})}
											</p>
										</div>

										<button
											onClick={() => {
												addToCart(item, -item.quantity);
												setCart(getCart());
											}}
											className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-xl transition flex items-center gap-1 mt-2 sm:mt-0"
										>
											<TbTrash size={18} />
											<span className="text-xs font-semibold sm:hidden">Remove</span>
										</button>
									</div>
								</div>
							))}
						</div>

						<div className="lg:col-span-1">
							<div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sticky top-24 shadow-sm">
								<h2 className="text-xl font-bold text-neutral-900 mb-6 pb-3 border-b border-neutral-200">
									Order Summary
								</h2>

								<div className="space-y-3 mb-6 pb-6 border-b border-neutral-200">
									{cart.map((item) => (
										<div
											key={item.productId}
											className="flex justify-between text-neutral-600 text-sm"
										>
											<span className="line-clamp-1 pr-2">
												{item.name} <span className="text-neutral-400">x{item.quantity}</span>
											</span>
											<span className="font-medium text-neutral-900 flex-shrink-0">
												LKR {(item.quantity * item.price).toLocaleString("en-US", {
													minimumFractionDigits: 0,
													maximumFractionDigits: 0,
												})}
											</span>
										</div>
									))}
								</div>

								<div className="space-y-3 mb-6 text-sm">
									<div className="flex justify-between text-neutral-600">
										<span>Subtotal</span>
										<span className="font-semibold text-neutral-900">
											LKR {getTotal().toLocaleString("en-US", {
												minimumFractionDigits: 0,
												maximumFractionDigits: 0,
											})}
										</span>
									</div>
									<div className="flex justify-between text-neutral-600">
										<span>Shipping</span>
										<span className="font-medium text-neutral-500">Calculated at checkout</span>
									</div>
								</div>
								<div className="text-xs text-[#E1743C] bg-[#E1743C]/10 border border-[#E1743C]/20 rounded-xl p-3 mb-6">
									We currently accept orders only for Colombo area deliveries.
								</div>
								<div className="flex justify-between items-center mb-6 text-xl font-bold border-t border-neutral-200 pt-4">
									<span className="text-neutral-900">Total</span>
									<span className="text-[#E1743C]">
										LKR {getTotal().toLocaleString("en-US", {
											minimumFractionDigits: 0,
											maximumFractionDigits: 0,
										})}
									</span>
								</div>
								<div className="space-y-3">
									<button
										onClick={() => {
											navigate("/checkout", { state: { items: cart } });
										}}
										className="w-full bg-[#E1743C] hover:bg-[#c9632e] text-white font-bold py-3.5 px-6 rounded-xl transition duration-200 shadow-sm text-base"
									>
										Proceed to Checkout
									</button>

									<button
										onClick={() => navigate("/products")}
										className="w-full bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-semibold py-3 px-6 rounded-xl transition text-sm"
									>
										Continue Shopping
									</button>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}