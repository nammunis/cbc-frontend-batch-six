import axios from "axios";
import { useEffect, useState } from "react";
import Loader from "../../components/loader";
import ProductCard from "../../components/productCard";
import { BiSearch } from "react-icons/bi";

export default function ProductsPage() {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [query, setQuery] = useState("");

	useEffect(() => {
		if (loading) {
			if (query === "") {
				axios
					.get(import.meta.env.VITE_BACKEND_URL + "/api/products")
					.then((res) => {
						setProducts(res.data);
						setLoading(false);
					})
					.catch(() => setLoading(false));
			} else {
				axios
					.get(import.meta.env.VITE_BACKEND_URL + "/api/products/search/" + query)
					.then((res) => {
						setProducts(res.data);
						setLoading(false);
					})
					.catch(() => setLoading(false));
			}
		}
	}, [loading]);

	return (
		<div className="w-full min-h-screen bg-white text-neutral-900 px-4 sm:px-8 lg:px-16 py-10 md:py-16">
			<div className="max-w-7xl mx-auto">
				<div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 pb-8">
					<div>
						<h1 className="flex items-baseline gap-2 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-2">
							<span className="font-serif italic text-neutral-900">Our</span>
							<span className="text-[#E1743C]">Collection</span>
						</h1>
						<p className="text-neutral-600 text-sm sm:text-base max-w-md">
							Explore our curated catalog of premium items.
						</p>
					</div>

					<div className="relative w-full md:w-80 lg:w-96">
						<BiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 text-xl" />
						<input
							type="text"
							placeholder="Search products..."
							value={query}
							onChange={(e) => {
								setQuery(e.target.value);
								setLoading(true);
							}}
							className="w-full h-[46px] bg-neutral-50 border border-neutral-300 rounded-xl pl-11 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E1743C] focus:bg-white transition-all duration-300"
						/>
					</div>
				</div>

				{loading ? (
					<div className="flex justify-center items-center py-24">
						<Loader />
					</div>
				) : (
					<>
						{products.length > 0 ? (
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
								{products.map((product) => (
									<ProductCard key={product.productId} product={product} />
								))}
							</div>
						) : (
							<div className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center my-12 flex flex-col items-center justify-center">
								<div className="w-12 h-12 rounded-full bg-neutral-200/60 flex items-center justify-center mb-4 text-[#E1743C]">
									<BiSearch className="text-2xl" />
								</div>
								<h3 className="text-xl font-semibold text-neutral-900 mb-1">
									No products found
								</h3>
								<p className="text-neutral-500 text-sm">
									Try checking for spelling errors or searching another term.
								</p>
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
}