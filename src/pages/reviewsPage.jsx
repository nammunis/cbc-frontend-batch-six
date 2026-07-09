import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "../components/loader";
import { FaStar } from "react-icons/fa";

export default function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterRating, setFilterRating] = useState("all");

    useEffect(() => {
        axios
            .get(import.meta.env.VITE_BACKEND_URL + "/api/reviews?limit=100")
            .then((response) => {
                const reviewsData = response.data.reviews || response.data;
                const reviewsArray = Array.isArray(reviewsData) ? reviewsData : [];

                const allReviews = reviewsArray.map((review) => ({
                    reviewId: review.reviewId,
                    orderId: review.orderId,
                    customerName: review.userName,
                    rating: review.rating || 0,
                    comment: review.comment || "",
                    approval: review.approval || "pending",
                    adminReply: review.adminReply || review.reply || review.adminResponse || "",
                    date: review.date || new Date()
                }));

                setReviews(allReviews.filter((review) => review.approval === "approved"));
                setIsLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching reviews:", error);
                toast.error("Failed to load reviews");
                setIsLoading(false);
            });
    }, []);

    const filteredReviews =
        filterRating === "all"
            ? reviews
            : reviews.filter((review) => review.rating === parseInt(filterRating));

    const avgRating =
        reviews.length > 0
            ? (
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                reviews.length
            ).toFixed(1)
            : 0;

    if (isLoading) {
        return <Loader />;
    }

    return (
        <div className="min-h-screen bg-white text-neutral-900 py-12 px-4 sm:px-8 lg:px-16">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10 pb-8 border-b border-neutral-200">
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-neutral-900 mb-3">
                        Customer <span className="text-[#E1743C]">Reviews</span>
                    </h1>
                    <p className="text-base sm:text-lg text-neutral-600 max-w-md mx-auto">
                        See what our valued customers say about their experiences at CBC Store.
                    </p>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-8 mb-10 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-5xl font-extrabold text-neutral-900">
                                    {avgRating}
                                </span>
                                <span className="text-neutral-500 text-sm font-medium">
                                    / 5.0
                                </span>
                            </div>
                            <div className="flex text-[#E1743C] mt-2 gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <FaStar
                                        key={i}
                                        size={20}
                                        className={
                                            i < Math.round(avgRating)
                                                ? "text-[#E1743C]"
                                                : "text-neutral-300"
                                        }
                                    />
                                ))}
                            </div>
                            <p className="text-neutral-500 text-sm mt-2 font-medium">
                                Based on {reviews.length} approved {reviews.length === 1 ? "review" : "reviews"}
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 w-full sm:w-auto">
                            <label className="text-neutral-700 text-sm font-semibold">
                                Filter by Rating:
                            </label>
                            <select
                                value={filterRating}
                                onChange={(e) => setFilterRating(e.target.value)}
                                className="px-4 py-2.5 bg-white border border-neutral-300 text-neutral-900 text-sm rounded-xl focus:outline-none focus:border-[#E1743C] focus:ring-1 focus:ring-[#E1743C] transition-all duration-200 cursor-pointer shadow-sm"
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                        </div>
                    </div>
                </div>
                {filteredReviews.length === 0 ? (
                    <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center my-8">
                        <div className="w-12 h-12 rounded-full bg-neutral-200/60 flex items-center justify-center mx-auto mb-4 text-[#E1743C]">
                            <FaStar className="text-xl" />
                        </div>
                        <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                            No reviews found
                        </h3>
                        <p className="text-neutral-500 text-sm">
                            {filterRating === "all"
                                ? "Be the first to leave a review!"
                                : `No reviews matched your ${filterRating}-star filter.`}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredReviews.map((review, index) => (
                            <div
                                key={review.reviewId || index}
                                className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-neutral-900">
                                            {review.customerName || "Anonymous Customer"}
                                        </h3>
                                        <p className="text-xs text-neutral-500 mt-0.5">
                                            {new Date(review.date).toLocaleDateString(undefined, {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </p>
                                    </div>
                                    <div className="flex text-[#E1743C] gap-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <FaStar
                                                key={i}
                                                size={16}
                                                className={
                                                    i < review.rating
                                                        ? "text-[#E1743C]"
                                                        : "text-neutral-200"
                                                }
                                            />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-neutral-700 text-sm sm:text-base leading-relaxed my-2">
                                    "{review.comment}"
                                </p>
                                <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-col gap-2">
                                    <span className="text-[11px] font-mono text-neutral-400">
                                        Order Ref: #{review.orderId}
                                    </span>

                                    {review.adminReply && (
                                        <div className="bg-[#E1743C]/5 border-l-2 border-[#E1743C] p-3 rounded-r-xl mt-1">
                                            <span className="text-xs font-bold text-[#E1743C] block mb-0.5">
                                                Store Response:
                                            </span>
                                            <p className="text-xs text-neutral-700 leading-relaxed">
                                                {review.adminReply}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}