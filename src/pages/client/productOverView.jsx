import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../../components/loader";
import ImageSlider from "../../components/imageSlider";
import { addToCart, getCart } from "../../utils/cart";
import toast from "react-hot-toast";

export default function ProductOverViewPage() {
	const params = useParams();
	const [product, setProduct] = useState(null);
	const navigate = useNavigate();
	const [status, setStatus] = useState("loading");
	useEffect(() => {
		if (status === "loading") {
			axios
				.get(
					import.meta.env.VITE_BACKEND_URL + `/api/products/${params.productId}`
				)
				.then((res) => {
					setProduct(res.data);
					console.log(res)
					setStatus("success");
				})
				.catch(() => {
					setStatus("error");
				});
		}
	}, [status]);

	return (
		<div className="w-full h-full bg-white">
			{status == "loading" && <Loader />}
			{status == "success" && (
				<div className="w-full h-full flex flex-col md:flex-row px-4 md:px-8 lg:px-16 py-8">
					<h1 className="text-2xl my-4 text-center font-bold text-[#0B0B0C] md:hidden">
						{product.name}{" "}
						<span className="font-light text-neutral-500">{product.altName.join(" | ")}</span>
					</h1>

					<div className="w-full md:w-[49%] h-full flex flex-col justify-center items-center ">
						<ImageSlider images={product.images} />
					</div>
					<div className="w-full md:w-[49%] h-full flex flex-col items-center pt-[50px] ">
						<h1 className="text-2xl font-bold hidden md:block text-[#0B0B0C]">
							{product.name}{" "}
							<span className="font-light text-neutral-500">{product.altName.join(" | ")}</span>
						</h1>
						<p className="text-lg p-2 text-neutral-600 text-center">{product.description}</p>
						<div className="w-full flex flex-col items-center mt-[20px]">
							{product.labelledPrice > product.price ? (
								<div>
									<span className="text-2xl font-semibold line-through mr-[20px] text-neutral-400">
										{product.labelledPrice.toLocaleString("en-US", {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</span>
									<span className="text-3xl font-bold text-[#E1743C]">
										{product.price.toLocaleString("en-US", {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</span>
								</div>
							) : (
								<div>
									<span className="text-3xl font-bold text-[#E1743C]">
										{product.price.toLocaleString("en-US", {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</span>
								</div>
							)}
						</div>
						<div className="w-full flex flex-row justify-center items-center mt-[20px]  gap-[10px]">
							<button
								onClick={() => {
									navigate("/checkout", {
										state: {
											items: [
												{
													productId: product.productId,
													quantity: 1,
													name: product.name,
													image: product.images[0],
													price: product.price,
												},
											],
										},
									});
								}}
								className="w-[200px] h-[50px] cursor-pointer rounded-xl shadow-lg shadow-black/10 text-white bg-[#0B0B0C] border-[3px] border-[#0B0B0C] hover:bg-white hover:text-[#0B0B0C] transition"
							>
								Buy Now
							</button>
							<button
								className="w-[200px] h-[50px] cursor-pointer rounded-xl shadow-lg shadow-[#E1743C]/20 text-white bg-[#E1743C] border-[3px] border-[#E1743C] hover:bg-white hover:text-[#E1743C] transition"
								onClick={() => {
									addToCart(product, 1);
									toast.success("Product added to cart");
									console.log(getCart());
								}}
							>
								Add to Cart
							</button>
						</div>
					</div>
				</div>
			)}
			{status == "error" && <div className="text-center py-16 text-neutral-500">Error loading product</div>}
		</div>
	);
}