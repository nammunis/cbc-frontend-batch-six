import { useEffect, useState } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import Loader from "./loader";

export default function CustomerReviews() {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [avgRating, setAvgRating] = useState(0);

    useEffect(() => {
        axios
            .get(import.meta.env.VITE_BACKEND_URL + "/api/reviews?limit=100")
            .then((response) => {
                const reviewsData = response.data.reviews || response.data;
                const reviewsArray = Array.isArray(reviewsData) ? reviewsData : [];

                const allReviews = reviewsArray
                    .filter((review) => (review.approval || "pending") === "approved")
                    .map((review) => ({
                        reviewId: review.reviewId,
                        orderId: review.orderId,
                        customerName: review.userName,
                        rating: review.rating || 0,
                        comment: review.comment || "",
                        date: review.date || new Date()
                    }))
                    .slice(0, 6); // Show only 6 latest reviews

                setReviews(allReviews);

                if (allReviews.length > 0) {
                    const avg = (
                        allReviews.reduce((sum, review) => sum + review.rating, 0) /
                        allReviews.length
                    ).toFixed(1);
                    setAvgRating(avg);
                }

                setIsLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching reviews:", error);
                setIsLoading(false);
            });
    }, []);

    if (isLoading) {
        return <Loader />;
    }

    if (reviews.length === 0) {
        return null;
    }

    return (
        <section className="py-16 px-4 sm:px-8 lg:px-16 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-4xl sm:text-5xl font-bold text-accent mb-4">
                        What Our Customers Say
                    </h2>
                    <p className="text-lg text-gray-600 mb-6">
                        Real reviews from real customers
                    </p>

                    <div className="flex items-center justify-center gap-4">
                        <div className="text-5xl font-bold text-accent">
                            {avgRating}
                        </div>
                        <div>
                            <div className="flex text-yellow-400 text-2xl gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <FaStar
                                        key={i}
                                        fill={
                                            i < Math.round(avgRating)
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                ))}
                            </div>
                            <p className="text-gray-600 mt-2">
                                Based on {reviews.length} reviews
                            </p>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reviews.map((review, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-yellow-400"
                        >
                            <div className="flex text-yellow-400 gap-1 mb-3">
                                {[...Array(5)].map((_, i) => (
                                    <FaStar
                                        key={i}
                                        size={16}
                                        fill={
                                            i < review.rating
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                ))}
                            </div>
                            <p className="text-gray-700 mb-4 line-clamp-3">
                                "{review.comment}"
                            </p>
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-accent">
                                    {review.customerName}
                                </h4>
                                <p className="text-xs text-gray-500">
                                    {new Date(review.date).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="text-center mt-12">
                    <a
                        href="/reviews"
                        className="inline-block px-8 py-3 bg-accent text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        View All Reviews
                    </a>
                </div>
            </div>
        </section>
    );
}
