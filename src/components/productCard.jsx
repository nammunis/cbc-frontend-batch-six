import { Link } from "react-router-dom";
import { FaStar, FaShoppingCart } from "react-icons/fa";
import { useState } from "react";

export default function ProductCard(props) {
	const product = props.product;
	const [imageError, setImageError] = useState(false);
	const [imageLoading, setImageLoading] = useState(true);
	const discountPercent = product.labelledPrice > product.price
		? Math.round(((product.labelledPrice - product.price) / product.labelledPrice) * 100)
		: 0;

	return (
		<Link
			to={"/overview/" + product.productId}
			className="group flex flex-col bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:scale-105 overflow-hidden border border-gray-100 h-auto min-h-[420px]"
		>
			{/* Image Container */}
			<div className="relative w-full h-40 sm:h-48 md:h-56 overflow-hidden bg-gradient-to-br from-gray-200 via-gray-100 to-gray-300">
				{product.images && product.images.length > 0 && !imageError ? (
					<>
						<div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center z-0">
							<FaShoppingCart className="text-gray-300 text-5xl animate-pulse" />
						</div>
						<img
							src={product.images[0]}
							alt={product.name || "Product"}
							className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 relative z-10"
							onError={() => setImageError(true)}
							style={{
								backgroundColor: 'transparent',
								backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3C/svg%3E")`
							}}
						/>
					</>
				) : (
					<div className="w-full h-full flex items-center justify-center">
						<div className="text-center">
							<FaShoppingCart className="text-gray-300 text-6xl mx-auto mb-2 opacity-40" />
							<p className="text-gray-400 text-xs font-medium">Product Image</p>
						</div>
					</div>
				)}
				{discountPercent > 0 && (
					<div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
						-{discountPercent}%
					</div>
				)}
				<div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center">
					<FaShoppingCart className="text-white text-3xl opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-75 group-hover:scale-100" />
				</div>
			</div>
			<div className="flex-1 flex flex-col p-3 sm:p-4">
				<span className="text-xs text-gray-500 mb-1">
					{product.category}
				</span>
				<h3 className="text-sm sm:text-base font-bold text-accent mb-2 line-clamp-2 group-hover:text-blue-700 transition">
					{product.productName || product.name}
				</h3>

				<div className="flex items-center gap-1 mb-3">
					<div className="flex text-yellow-400">
						{[...Array(5)].map((_, i) => (
							<FaStar key={i} size={12} />
						))}
					</div>
					<span className="text-xs text-gray-500">(5.0)</span>
				</div>
				<div className="mt-auto">
					{product.labelledPrice > product.price ? (
						<div className="flex items-center gap-2">
							<span className="text-lg sm:text-xl font-bold text-green-600">
								LKR {product.price.toLocaleString('en-US', {
									minimumFractionDigits: 0,
									maximumFractionDigits: 0
								})}
							</span>
							<span className="text-xs sm:text-sm text-gray-400 line-through">
								LKR {product.labelledPrice.toLocaleString('en-US', {
									minimumFractionDigits: 0,
									maximumFractionDigits: 0
								})}
							</span>
						</div>
					) : (
						<span className="text-lg sm:text-xl font-bold text-green-600">
							LKR {product.price.toLocaleString('en-US', {
								minimumFractionDigits: 0,
								maximumFractionDigits: 0
							})}
						</span>
					)}
				</div>
				<div className="mt-2 text-xs text-green-600 font-semibold">
					In Stock
				</div>
			</div>
		</Link>);
}