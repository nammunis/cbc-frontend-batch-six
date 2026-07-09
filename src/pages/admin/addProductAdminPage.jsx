import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import uploadFile from "../../utils/mediaUpload";
import {
	BiArrowBack,
	BiCloudUpload,
	BiX,
	BiPackage,
	BiDollarCircle,
	BiImageAdd
} from "react-icons/bi";

export default function AddProductPage() {
	const [productId, setProductId] = useState("");
	const [productName, setProductName] = useState("");
	const [alternativeNames, setAlternativeNames] = useState("");
	const [labelledPrice, setLabelledPrice] = useState("");
	const [price, setPrice] = useState("");
	const [images, setImages] = useState([]);
	const [imagePreviews, setImagePreviews] = useState([]);
	const [description, setDescription] = useState("");
	const [stock, setStock] = useState("");
	const [unit, setUnit] = useState("1 kg"); // Food Specific (e.g., 500g, 1kg, 1 Pack)
	const [isAvailable, setIsAvailable] = useState(true);
	const [category, setCategory] = useState("vegetables");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadStage, setUploadStage] = useState("");
	const [uploadError, setUploadError] = useState("");

	const navigate = useNavigate();

	const handleImageChange = (e) => {
		const files = Array.from(e.target.files);
		setImages(files);

		const previews = files.map((file) => URL.createObjectURL(file));
		setImagePreviews(previews);
	};

	const removeSelectedImage = (index) => {
		const updatedFiles = Array.from(images).filter((_, i) => i !== index);
		const updatedPreviews = imagePreviews.filter((_, i) => i !== index);

		setImages(updatedFiles);
		setImagePreviews(updatedPreviews);
	};

	async function handleSubmit(e) {
		e.preventDefault();

		if (!productId || !productName || !price) {
			toast.error("Please fill in all required fields.");
			return;
		}

		setIsSubmitting(true);
		setUploadProgress(0);
		setUploadStage("Preparing upload...");
		setUploadError("");

		try {
			const responses = [];
			const totalImages = images.length;

			if (totalImages > 0) {
				for (let i = 0; i < totalImages; i++) {
					setUploadStage(`Uploading image ${i + 1} of ${totalImages}...`);
					const uploadedUrl = await uploadFile(images[i]);
					responses.push(uploadedUrl);

					const progressFromUploads = Math.round(((i + 1) / totalImages) * 90);
					setUploadProgress(progressFromUploads);
				}
			} else {
				setUploadProgress(90);
			}

			setUploadStage("Saving product data...");

			const altNamesInArray = alternativeNames
				? alternativeNames.split(",").map((name) => name.trim())
				: [];

			const productData = {
				productId: productId,
				productName: productName,
				altName: altNamesInArray,
				labelledPrice: Number(labelledPrice),
				price: Number(price),
				images: responses,
				description: description,
				unit: unit,
				stock: Number(stock),
				isAvailable: isAvailable,
				catagory: category,
			};

			const token = localStorage.getItem("token");

			if (!token) {
				setUploadProgress(100);
				setUploadStage("Completed with error");
				setUploadError("Session expired. Please login again.");
				toast.error("Session expired. Please login again.");
				navigate("/login");
				return;
			}

			await axios.post(
				import.meta.env.VITE_BACKEND_URL + "/api/products",
				productData,
				{
					headers: {
						Authorization: "Bearer " + token,
					},
				}
			);

			setUploadProgress(100);
			setUploadStage("Upload complete");

			toast.success("Food item added successfully!");
			navigate("/admin/products");
		} catch (error) {
			setUploadProgress(100);
			setUploadStage("Completed with error");
			setUploadError(
				error?.response?.data?.message ||
				error?.message ||
				"Failed to upload media or add product"
			);

			console.error("Error adding product:", error);
			toast.error(
				error?.response?.data?.message ||
				error?.message ||
				"Failed to upload media or add product"
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<div className="w-full min-h-screen bg-[#F8F9FA] text-[#212529] px-4 sm:px-8 py-8 flex justify-center pb-28">
			<div className="w-full max-w-4xl space-y-6">

				{/* Header */}
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
					<div>
						<h1 className="text-3xl font-bold text-[#1F2937]">
							Food & Grocery <span className="text-[#E1743C]">Management</span>
						</h1>
						<p className="text-[#6C757D] text-sm mt-1 font-normal">
							Add fresh produce, groceries, and food items to your inventory.
						</p>
					</div>

					<div className="flex items-center gap-2 bg-[#EFEFEF] p-1.5 rounded-xl self-start sm:self-center">
						<Link
							to="/admin/products"
							className="px-4 py-2 rounded-lg text-xs font-semibold text-[#6C757D] hover:text-[#212529] transition-all flex items-center gap-1.5"
						>
							<BiArrowBack size={16} />
							Back to Products
						</Link>
						<span className="bg-white text-[#212529] px-4 py-2 rounded-lg text-xs font-bold shadow-xs">
							Add Food Item
						</span>
					</div>
				</div>

				{/* Form Body */}
				<form onSubmit={handleSubmit} className="space-y-6">

					{/* General Information Section */}
					<div className="bg-white border border-[#E9ECEF] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
						<div className="flex items-center justify-between pb-4 border-b border-[#F1F3F5]">
							<div className="flex items-center gap-2.5">
								<div className="p-2 bg-[#E8F0FE] text-[#2B6CB0] rounded-xl">
									<BiPackage size={20} />
								</div>
								<h2 className="text-lg font-bold text-[#1F2937]">General Information</h2>
							</div>
							<span className="text-xs bg-[#E8F0FE] text-[#2B6CB0] px-3 py-1 rounded-full font-bold">
								Grocery Item
							</span>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
							{/* Product ID */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Item Code / SKU <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									required
									placeholder="e.g. #VEG-TOM-001"
									value={productId}
									onChange={(e) => setProductId(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>

							{/* Item Name */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Food Item Name <span className="text-red-500">*</span>
								</label>
								<input
									type="text"
									required
									placeholder="e.g. Fresh Red Tomatoes"
									value={productName}
									onChange={(e) => setProductName(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>
						</div>

						{/* Alternative / Local Names */}
						<div className="flex flex-col gap-1.5">
							<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
								Local / Alternative Names <span className="text-[#ADB5BD] font-normal lowercase">(comma separated)</span>
							</label>
							<input
								type="text"
								placeholder="e.g. තක්කාලි, Thakkali, Organic Tomato"
								value={alternativeNames}
								onChange={(e) => setAlternativeNames(e.target.value)}
								className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
							/>
						</div>

						{/* Description */}
						<div className="flex flex-col gap-1.5">
							<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
								Item Description
							</label>
							<textarea
								rows="3"
								placeholder="Provide freshness details, origin, or storage suggestions..."
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl p-4 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
							></textarea>
						</div>
					</div>

					{/* Media Upload Section */}
					<div className="bg-white border border-[#E9ECEF] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
						<div className="flex items-center gap-2.5 pb-4 border-b border-[#F1F3F5]">
							<div className="p-2 bg-[#E8F0FE] text-[#2B6CB0] rounded-xl">
								<BiImageAdd size={20} />
							</div>
							<h2 className="text-lg font-bold text-[#1F2937]">Product Images</h2>
						</div>

						<div className="relative border-2 border-dashed border-[#DEE2E6] hover:border-[#E1743C] rounded-2xl p-8 transition-all group text-center cursor-pointer bg-[#FAFBFD] hover:bg-[#E1743C]/5">
							<input
								multiple
								type="file"
								accept="image/*"
								onChange={handleImageChange}
								className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
							/>
							<div className="flex flex-col items-center justify-center gap-2">
								<div className="w-12 h-12 rounded-full bg-white border border-[#DEE2E6] text-[#E1743C] flex items-center justify-center group-hover:scale-105 transition-all shadow-2xs">
									<BiCloudUpload size={24} />
								</div>
								<div className="text-sm text-[#212529]">
									<span className="font-bold text-[#E1743C]">Click to upload</span> or drag food images here
								</div>
								<p className="text-xs text-[#6C757D]">PNG, JPG, WEBP formats allowed</p>
							</div>
						</div>

						{/* Image Previews */}
						{imagePreviews.length > 0 && (
							<div className="grid grid-cols-4 sm:grid-cols-6 gap-3 pt-2">
								{imagePreviews.map((preview, idx) => (
									<div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-[#DEE2E6] bg-[#F8F9FA]">
										<img
											src={preview}
											alt={`Preview ${idx + 1}`}
											className="w-full h-full object-cover"
										/>
										<button
											type="button"
											onClick={() => removeSelectedImage(idx)}
											className="absolute top-1 right-1 bg-black/60 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all"
										>
											<BiX size={14} />
										</button>
									</div>
								))}
							</div>
						)}
					</div>

					{/* Pricing, Unit and Stock Section */}
					<div className="bg-white border border-[#E9ECEF] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
						<div className="flex items-center gap-2.5 pb-4 border-b border-[#F1F3F5]">
							<div className="p-2 bg-[#E8F0FE] text-[#2B6CB0] rounded-xl">
								<BiDollarCircle size={20} />
							</div>
							<h2 className="text-lg font-bold text-[#1F2937]">Pricing, Unit & Stock</h2>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
							{/* Labelled Price */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									MRP / Regular Price (LKR)
								</label>
								<input
									type="number"
									min="0"
									placeholder="e.g. 450.00"
									value={labelledPrice}
									onChange={(e) => setLabelledPrice(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>

							{/* Selling Price */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Selling Price (LKR) <span className="text-red-500">*</span>
								</label>
								<input
									type="number"
									required
									min="0"
									placeholder="e.g. 380.00"
									value={price}
									onChange={(e) => setPrice(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm font-bold text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
							{/* Portion / Net Weight */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Unit / Weight
								</label>
								<input
									type="text"
									placeholder="e.g. 1 kg, 500g, 1 Pack"
									value={unit}
									onChange={(e) => setUnit(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>

							{/* Stock Quantity */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Available Stock
								</label>
								<input
									type="number"
									min="0"
									placeholder="0"
									value={stock}
									onChange={(e) => setStock(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] placeholder:text-[#ADB5BD] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								/>
							</div>

							{/* Availability */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Status
								</label>
								<select
									value={isAvailable}
									onChange={(e) => setIsAvailable(e.target.value === "true")}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all"
								>
									<option value={true}>In Stock (Active)</option>
									<option value={false}>Out of Stock</option>
								</select>
							</div>

							{/* Food Category */}
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold uppercase tracking-wider text-[#6C757D]">
									Category
								</label>
								<select
									value={category}
									onChange={(e) => setCategory(e.target.value)}
									className="w-full bg-[#FAFBFD] border border-[#DEE2E6] rounded-xl px-4 py-2.5 text-sm text-[#212529] focus:bg-white focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all capitalize"
								>
									<option value="vegetables">Vegetables</option>
									<option value="fruits">Fruits</option>
									<option value="spices">Spices & Condiments</option>
									<option value="rice_grains">Rice & Grains</option>
									<option value="bakery_snacks">Bakery & Snacks</option>
									<option value="beverages">Beverages</option>
									<option value="prepared_food">Prepared Foods</option>
								</select>
							</div>
						</div>
					</div>

					{/* Bottom Action Bar */}
					<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E9ECEF] py-3.5 px-6 z-30 shadow-md">
						<div className="max-w-4xl mx-auto flex items-center justify-between">
							<span className="text-xs text-[#6C757D] font-medium hidden sm:inline-block">
								Make sure all mandatory fields (<span className="text-red-500">*</span>) are filled correctly.
							</span>
							<div className="flex items-center gap-3 w-full sm:w-auto justify-end">
								<Link
									to="/admin/products"
									className="px-5 py-2.5 border border-[#DEE2E6] text-[#212529] hover:bg-[#F8F9FA] rounded-xl text-xs font-bold transition-all"
								>
									Cancel
								</Link>
								<button
									type="submit"
									disabled={isSubmitting}
									className="px-6 py-2.5 bg-[#E1743C] hover:bg-[#c9632e] text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
								>
									{isSubmitting ? (
										<>
											<span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
											<span>Saving Food Item...</span>
										</>
									) : (
										"Add Food Item"
									)}
								</button>
							</div>
						</div>

						{(isSubmitting || uploadProgress > 0 || uploadError) && (
							<div className="max-w-4xl mx-auto mt-3">
								<div className="flex items-center justify-between text-[11px] text-[#6C757D] mb-1">
									<span>{uploadStage || "Processing..."}</span>
									<span className="font-semibold">{uploadProgress}%</span>
								</div>
								<div className="w-full h-2 bg-[#E9ECEF] rounded-full overflow-hidden">
									<div
										className={`h-full transition-all duration-300 ${uploadError ? "bg-red-500" : "bg-[#E1743C]"}`}
										style={{ width: `${uploadProgress}%` }}
									/>
								</div>
								{uploadError && uploadProgress === 100 && (
									<p className="text-[11px] text-red-600 font-medium mt-1">{uploadError}</p>
								)}
							</div>
						)}
					</div>

				</form>
			</div>
		</div>
	);
}