import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { BiArrowBack, BiCloudUpload, BiLoaderAlt } from "react-icons/bi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import uploadFile from "../../utils/mediaUpload";

export default function UpdateProductPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const [productId, setProductId] = useState(location.state?.productId || "");
    const [productName, setProductName] = useState(location.state?.productName || "");
    const [alternativeNames, setAlternativeNames] = useState(
        Array.isArray(location.state?.altName) ? location.state.altName.join(", ") : ""
    );
    const [labelledPrice, setLabelledPrice] = useState(location.state?.labelledPrice || 0);
    const [price, setPrice] = useState(location.state?.price || 0);
    const [images, setImages] = useState([]);
    const [existingImages] = useState(location.state?.images || []);
    const [description, setDescription] = useState(location.state?.description || "");
    const [stock, setStock] = useState(location.state?.stock || 0);
    const [isAvailable, setIsAvailable] = useState(location.state?.isAvailable ?? true);
    const [category, setCategory] = useState(location.state?.catagory || "vegetables");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e) {
        e?.preventDefault();
        setIsSubmitting(true);

        try {
            let uploadedImageUrls = [];

            if (images.length > 0) {
                const promisesArray = Array.from(images).map((file) => uploadFile(file));
                uploadedImageUrls = await Promise.all(promisesArray);
            } else {
                uploadedImageUrls = existingImages;
            }

            const altNamesInArray = alternativeNames
                .split(",")
                .map((item) => item.trim())
                .filter((item) => item.length > 0);

            const productData = {
                productId: productId,
                productName: productName,
                altName: altNamesInArray,
                labelledPrice: Number(labelledPrice),
                price: Number(price),
                images: uploadedImageUrls,
                description: description,
                stock: Number(stock),
                isAvailable: isAvailable,
                catagory: category,
            };

            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            await axios.put(
                import.meta.env.VITE_BACKEND_URL + "/api/products/" + productId,
                productData,
                {
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                }
            );

            toast.success("Food item updated successfully!");
            navigate("/admin/products");
        } catch (error) {
            console.error("Update failed:", error);
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to update food item"
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="w-full min-h-screen bg-[#F8F9FA] text-[#212529] px-4 sm:px-8 py-8 flex justify-center items-start">
            <div className="w-full max-w-3xl bg-white border border-[#E9ECEF] rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#F1F3F5]">
                    <div>
                        <h1 className="text-2xl font-bold text-[#1F2937]">
                            Update <span className="text-[#10B981]">Food Item</span>
                        </h1>
                        <p className="text-xs text-[#6C757D] mt-1">
                            Modify food item details, pricing, stock levels, and product images.
                        </p>
                    </div>
                    <Link
                        to="/admin/products"
                        className="flex items-center gap-1 text-xs font-semibold text-[#6C757D] hover:text-[#212529] bg-[#FAFBFD] border border-[#DEE2E6] px-3 py-2 rounded-xl transition-all"
                    >
                        <BiArrowBack size={16} />
                        Back to Inventory
                    </Link>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                        {/* Item Code / SKU (Product ID) */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Item Code / SKU
                            </label>
                            <input
                                disabled
                                type="text"
                                value={productId}
                                className="w-full bg-[#FAFBFD] border border-[#E9ECEF] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#6C757D] cursor-not-allowed outline-none"
                            />
                        </div>

                        {/* Food Item Name */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Food Item Name
                            </label>
                            <input
                                required
                                type="text"
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                placeholder="e.g. Fresh Organic Tomatoes"
                                className="w-full border border-[#DEE2E6] rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            />
                        </div>

                        {/* Local / Alternative Names */}
                        <div className="sm:col-span-2 flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Local / Alternative Names <span className="text-[10px] text-[#9CA3AF] font-normal">(Comma-separated)</span>
                            </label>
                            <input
                                type="text"
                                value={alternativeNames}
                                onChange={(e) => setAlternativeNames(e.target.value)}
                                placeholder="e.g. තක්කාලි, Thakkali, Local Tomato"
                                className="w-full border border-[#DEE2E6] rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            />
                        </div>

                        {/* Regular Price (MRP) */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Regular Price / MRP (LKR)
                            </label>
                            <input
                                required
                                type="number"
                                min="0"
                                value={labelledPrice}
                                onChange={(e) => setLabelledPrice(e.target.value)}
                                className="w-full border border-[#DEE2E6] rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            />
                        </div>

                        {/* Selling Price */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Selling Price (LKR)
                            </label>
                            <input
                                required
                                type="number"
                                min="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full border border-[#DEE2E6] rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            />
                        </div>

                        {/* Food Category */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full border border-[#DEE2E6] bg-white rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all capitalize"
                            >
                                <option value="vegetables">Vegetables</option>
                                <option value="fruits">Fruits</option>
                                <option value="rice & grains">Rice & Grains</option>
                                <option value="dairy & eggs">Dairy & Eggs</option>
                                <option value="meat & seafood">Meat & Seafood</option>
                                <option value="bakery">Bakery & Bread</option>
                                <option value="beverages">Beverages</option>
                                <option value="snacks">Snacks & Confectionery</option>
                            </select>
                        </div>

                        {/* Stock Quantity */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Stock Quantity / Weight
                            </label>
                            <input
                                required
                                type="number"
                                min="0"
                                value={stock}
                                onChange={(e) => setStock(e.target.value)}
                                placeholder="Quantity or Kg"
                                className="w-full border border-[#DEE2E6] rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            />
                        </div>

                        {/* Availability Status */}
                        <div className="sm:col-span-2 flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Availability Status
                            </label>
                            <select
                                value={isAvailable}
                                onChange={(e) => setIsAvailable(e.target.value === "true")}
                                className="w-full border border-[#DEE2E6] bg-white rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all"
                            >
                                <option value={true}>In Stock (Active for sale)</option>
                                <option value={false}>Out of Stock / Unavailable</option>
                            </select>
                        </div>

                        {/* Images Upload */}
                        <div className="sm:col-span-2 flex flex-col gap-2">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Food Images
                            </label>

                            {/* Existing Images Preview */}
                            {existingImages.length > 0 && (
                                <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
                                    {existingImages.map((imgUrl, idx) => (
                                        <img
                                            key={idx}
                                            src={imgUrl}
                                            alt={`Food item ${idx + 1}`}
                                            className="w-14 h-14 object-cover rounded-xl border border-[#E9ECEF]"
                                        />
                                    ))}
                                </div>
                            )}

                            <div className="relative border-2 border-dashed border-[#DEE2E6] hover:border-[#10B981] bg-[#FAFBFD] rounded-2xl p-4 text-center transition-colors cursor-pointer">
                                <input
                                    multiple
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImages(e.target.files)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center justify-center gap-1 text-[#6C757D]">
                                    <BiCloudUpload size={28} className="text-[#10B981]" />
                                    <p className="text-xs font-semibold text-[#212529]">
                                        {images.length > 0
                                            ? `${images.length} new food image(s) selected`
                                            : "Click or drag food images here"}
                                    </p>
                                    <p className="text-[11px] text-[#9CA3AF]">
                                        PNG, JPG, WEBP formats allowed (Leave empty to keep existing images)
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Item Description */}
                        <div className="sm:col-span-2 flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#6C757D] uppercase tracking-wider">
                                Food Item Description
                            </label>
                            <textarea
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter fresh food details, ingredients, or cooking suggestions..."
                                className="w-full border border-[#DEE2E6] rounded-xl p-3.5 text-sm font-medium focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition-all resize-y"
                            ></textarea>
                        </div>

                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F1F3F5]">
                        <Link
                            to="/admin/products"
                            className="bg-[#FAFBFD] border border-[#DEE2E6] hover:bg-[#F8F9FA] text-[#212529] font-bold text-xs py-2.5 px-6 rounded-xl transition-all"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center gap-2 bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition-all shadow-xs"
                        >
                            {isSubmitting ? (
                                <>
                                    <BiLoaderAlt size={16} className="animate-spin" />
                                    Updating Item...
                                </>
                            ) : (
                                "Update Item"
                            )}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}