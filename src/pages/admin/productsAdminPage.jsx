import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiEdit, BiPlus, BiTrash } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../../components/loader";

export default function ProductsAdminPage() {
	const [products, setProducts] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (isLoading) {
			axios
				.get(import.meta.env.VITE_BACKEND_URL + "/api/products")
				.then((res) => {
					setProducts(res.data);
					setIsLoading(false);
				})
				.catch(() => {
					toast.error("Failed to fetch products");
					setIsLoading(false);
				});
		}
	}, [isLoading]);

	const navigate = useNavigate();

	const handleDelete = (productId) => {
		const token = localStorage.getItem("token");
		if (token == null) {
			navigate("/login");
			return;
		}

		if (!window.confirm("Are you sure you want to delete this product?")) return;

		axios
			.delete(
				import.meta.env.VITE_BACKEND_URL + "/api/products/" + productId,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			)
			.then(() => {
				toast.success("Product deleted successfully");
				setIsLoading(true);
			})
			.catch(() => {
				toast.error("Failed to delete product");
			});
	};

	return (
		<div className="w-full min-h-screen bg-[#F8F9FA] text-[#212529] px-4 sm:px-8 py-8">
			{isLoading ? (
				<Loader />
			) : (
				<div className="max-w-7xl mx-auto space-y-6">
					{/* Header Section */}
					<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
						<div>
							<h1 className="text-3xl font-bold text-[#1F2937]">
								Products <span className="text-[#E1743C]">Management</span>
							</h1>
							<p className="text-[#6C757D] text-sm mt-1">
								Track, update, and manage {products.length} catalog item{products.length !== 1 ? 's' : ''}.
							</p>
						</div>

						{/* Top Action / Toggle Area */}
						<div className="flex items-center gap-3">
							<Link
								to="/admin/newProduct"
								className="flex items-center gap-2 bg-[#E1743C] hover:bg-[#c9632e] text-white font-bold text-xs py-2.5 px-5 rounded-xl transition-all shadow-xs"
							>
								<BiPlus size={18} />
								Add New Product
							</Link>
						</div>
					</div>

					{/* Empty State */}
					{products.length === 0 ? (
						<div className="text-center py-16 bg-white border border-[#E9ECEF] rounded-2xl shadow-xs space-y-4">
							<p className="text-[#6C757D] text-base font-medium">No products found in catalog.</p>
							<Link
								to="/admin/newProduct"
								className="inline-flex items-center gap-2 bg-[#E1743C] hover:bg-[#c9632e] text-white font-bold text-xs py-2.5 px-5 rounded-xl transition-all"
							>
								<BiPlus size={18} />
								Add First Product
							</Link>
						</div>
					) : (
						<>
							{/* Mobile: Card View */}
							<div className="md:hidden space-y-4">
								{products.map((product, index) => (
									<div
										key={index}
										className="bg-white border border-[#E9ECEF] rounded-2xl overflow-hidden shadow-xs space-y-3 p-4"
									>
										<div className="flex gap-4 items-center">
											{product.images && product.images.length > 0 ? (
												<img
													src={product.images[0]}
													alt={product.productName}
													className="w-20 h-20 object-cover rounded-xl border border-[#E9ECEF]"
												/>
											) : (
												<div className="w-20 h-20 bg-[#FAFBFD] border border-[#E9ECEF] rounded-xl flex items-center justify-center text-xs text-[#ADB5BD] font-semibold">
													No Img
												</div>
											)}
											<div className="flex-1 min-w-0">
												<h3 className="font-bold text-[#1F2937] text-base truncate">
													{product.productName}
												</h3>
												<p className="text-xs text-[#6C757D] font-medium">
													ID: {product.productId}
												</p>
												<span className="inline-block mt-1 text-[11px] font-bold uppercase bg-[#FAFBFD] border border-[#DEE2E6] text-[#6C757D] px-2.5 py-0.5 rounded-md">
													{product.catagory}
												</span>
											</div>
										</div>

										<div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F1F3F5] text-xs">
											<div>
												<p className="text-[#6C757D] font-semibold">Selling Price</p>
												<p className="font-bold text-[#1F2937] text-sm">LKR {product.price?.toLocaleString()}</p>
											</div>
											<div>
												<p className="text-[#6C757D] font-semibold">Labelled Price</p>
												<p className="font-semibold text-[#ADB5BD] line-through">LKR {product.labelledPrice?.toLocaleString()}</p>
											</div>
											<div className="mt-1">
												<p className="text-[#6C757D] font-semibold">Stock</p>
												<p className="font-bold text-[#212529]">{product.stock}</p>
											</div>
											<div className="mt-1">
												<p className="text-[#6C757D] font-semibold">Status</p>
												<span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${product.stock > 0
														? "bg-[#E8F0FE] text-[#2B6CB0]"
														: "bg-red-50 text-red-600"
													}`}>
													{product.stock > 0 ? "In Stock" : "Out of Stock"}
												</span>
											</div>
										</div>

										<div className="flex gap-2 pt-2 border-t border-[#F1F3F5]">
											<button
												onClick={() => handleDelete(product.productId)}
												className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-xl text-xs font-bold transition-all"
											>
												Delete
											</button>
											<button
												onClick={() => navigate("/admin/updateProduct", { state: product })}
												className="flex-1 bg-[#FAFBFD] border border-[#DEE2E6] hover:bg-[#F8F9FA] text-[#212529] py-2 rounded-xl text-xs font-bold transition-all"
											>
												Edit
											</button>
										</div>
									</div>
								))}
							</div>

							{/* Desktop: Table View */}
							<div className="hidden md:block bg-white border border-[#E9ECEF] rounded-2xl shadow-xs overflow-hidden">
								<table className="w-full text-left border-collapse">
									<thead>
										<tr className="border-b border-[#E9ECEF] bg-[#FAFBFD] text-[11px] font-bold uppercase tracking-wider text-[#6C757D]">
											<th className="px-6 py-4">Image</th>
											<th className="px-6 py-4">Order / Item ID</th>
											<th className="px-6 py-4">Product Name</th>
											<th className="px-6 py-4">Category</th>
											<th className="px-6 py-4">Stock</th>
											<th className="px-6 py-4">Status</th>
											<th className="px-6 py-4 text-right">Total (LKR)</th>
											<th className="px-6 py-4 text-center">Actions</th>
										</tr>
									</thead>

									<tbody className="divide-y divide-[#F1F3F5] text-sm text-[#212529]">
										{products.map((product, index) => (
											<tr key={index} className="hover:bg-[#FAFBFD] transition-colors">
												{/* Image */}
												<td className="px-6 py-4">
													{product.images && product.images.length > 0 ? (
														<img
															src={product.images[0]}
															alt={product.productName}
															className="w-12 h-12 object-cover rounded-xl border border-[#E9ECEF]"
														/>
													) : (
														<div className="w-12 h-12 bg-[#F8F9FA] border border-[#E9ECEF] rounded-xl flex items-center justify-center text-[10px] text-[#ADB5BD] font-semibold">
															No Img
														</div>
													)}
												</td>

												{/* Product ID */}
												<td className="px-6 py-4 font-semibold text-xs text-[#212529]">
													{product.productId}
												</td>

												{/* Name */}
												<td className="px-6 py-4 font-bold text-[#1F2937]">
													{product.productName}
												</td>

												{/* Category */}
												<td className="px-6 py-4 capitalize text-xs font-medium text-[#6C757D]">
													{product.catagory}
												</td>

												{/* Stock */}
												<td className="px-6 py-4 font-medium text-xs">
													{product.stock}
												</td>

												{/* Status Pill Badge (Matching image) */}
												<td className="px-6 py-4">
													<span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${product.stock > 0
															? "bg-[#E8F0FE] text-[#2B6CB0]"
															: "bg-red-50 text-red-600"
														}`}>
														{product.stock > 0 ? "Approved" : "Out of Stock"}
													</span>
												</td>

												{/* Price */}
												<td className="px-6 py-4 text-right font-bold text-[#1F2937]">
													{product.price?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
												</td>

												{/* Actions */}
												<td className="px-6 py-4">
													<div className="flex items-center justify-center gap-2">
														<button
															onClick={() => navigate("/admin/updateProduct", { state: product })}
															className="p-2 text-[#6C757D] hover:text-[#212529] hover:bg-[#F8F9FA] rounded-lg transition-all"
															title="Edit"
														>
															<BiEdit size={18} />
														</button>
														<button
															onClick={() => handleDelete(product.productId)}
															className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
															title="Delete"
														>
															<BiTrash size={18} />
														</button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</>
					)}
				</div>
			)}
		</div>
	);
}