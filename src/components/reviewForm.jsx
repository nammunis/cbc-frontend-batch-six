import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaStar } from "react-icons/fa";

export default function ReviewForm({ orderId, productId, productName, initialReview = null, onReviewSubmitted, onClose }) {
    const [rating, setRating] = useState(initialReview?.rating || 5);
    const [comment, setComment] = useState(initialReview?.comment || "");
    const [loading, setLoading] = useState(false);
    const [hoveredRating, setHoveredRating] = useState(0);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (rating < 1 || rating > 5) {
            toast.error("Please select a rating between 1 and 5");
            return;
        }

        if (!orderId || !productId) {
            toast.error("Order or product information is missing. Please refresh and try again.");
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Please login to submit a review");
                setLoading(false);
                return;
            }

            const payload = {
                orderId,
                productId,
                rating: parseInt(rating),
                comment,
                approval: "pending",
            };

            const headers = {
                Authorization: `Bearer ${token}`,
            };

            const reviewId = initialReview?._id || initialReview?.reviewId;
            const requestCandidates = reviewId
                ? [
                    { method: "put", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews/${reviewId}` },
                    { method: "patch", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews/${reviewId}` },
                    { method: "put", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews/update/${reviewId}` },
                    { method: "patch", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews/update` },
                ]
                : [
                    { method: "post", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews` },
                    { method: "post", url: `${import.meta.env.VITE_BACKEND_URL}/api/reviews/create` },
                ];

            let response = null;
            let lastError = null;
            for (const candidate of requestCandidates) {
                try {
                    response = await axios.request({
                        method: candidate.method,
                        url: candidate.url,
                        data: reviewId ? { ...payload, reviewId } : payload,
                        headers,
                    });
                    if (response?.status >= 200 && response?.status < 300) {
                        break;
                    }
                } catch (err) {
                    lastError = err;

                    const status = err?.response?.status;
                    const shouldTryNext = status === 404 || status === 405;
                    if (!shouldTryNext) {
                        break;
                    }
                }
            }

            if (!response) {
                throw lastError || new Error("Unable to submit review");
            }

            const savedReview = response.data?.review || response.data?.data || response.data;
            toast.success(initialReview ? "Review updated successfully!" : "Review submitted successfully!");
            if (onReviewSubmitted) {
                onReviewSubmitted(savedReview);
            }
            if (onClose) {
                onClose();
            }
        } catch (err) {
            console.error(err);
            toast.error(
                err?.response?.data?.error ||
                err?.response?.data?.message ||
                err?.message ||
                "Failed to submit review"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
                {/* Header */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-accent mb-2">{initialReview ? "Edit Review" : "Leave a Review"}</h2>
                    <p className="text-gray-600">{productName}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Rating
                        </label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoveredRating(star)}
                                    onMouseLeave={() => setHoveredRating(0)}
                                    className="focus:outline-none transition transform hover:scale-110"
                                >
                                    <FaStar
                                        size={32}
                                        className={`${star <= (hoveredRating || rating)
                                            ? "text-yellow-400"
                                            : "text-gray-300"
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                            {rating === 5
                                ? "Excellent"
                                : rating === 4
                                    ? "Good"
                                    : rating === 3
                                        ? "Average"
                                        : rating === 2
                                            ? "Poor"
                                            : "Very Poor"}
                        </p>
                    </div>

                    {/* Comment */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Comment (Optional)
                        </label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share your experience with this product..."
                            className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                            rows="4"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 rounded-lg transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-accent hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Saving..." : initialReview ? "Update Review" : "Submit Review"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
