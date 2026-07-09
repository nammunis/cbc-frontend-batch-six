import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "../../components/loader";
import {
    FaTimes,
    FaCheck,
    FaStar,
    FaSearch,
    FaFilter,
    FaRegStar,
    FaCommentDots,
    FaClock,
    FaCheckCircle,
    FaTimesCircle,
    FaUser,
    FaShoppingBag
} from "react-icons/fa";

export default function OrdersReviewPageAdmin() {
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [reviewModal, setReviewModal] = useState(false);
    const [selectedReview, setSelectedReview] = useState(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const [reviewForm, setReviewForm] = useState({
        reviewId: "",
        orderId: "",
        rating: 5,
        comment: "",
        approval: "pending",
        adminReply: "",
    });

    const getHeaders = useCallback(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please login first");
            navigate("/login");
            return null;
        }

        return {
            Authorization: `Bearer ${token}`,
        };
    }, [navigate]);

    const normalizeReview = (review, index = 0) => {
        const id = review._id || review.id || review.reviewId || `review-${index}`;
        return {
            _id: id,
            reviewId: review.reviewId || id,
            orderId: review.orderId || review.orderID || "-",
            customerName: review.userName || review.customerName || review.user?.firstName || "Unknown",
            customerEmail: review.userEmail || review.email || review.user?.email || "-",
            rating: Number(review.rating || 5),
            comment: review.comment || review.review || "",
            approval: review.approval || review.status || "pending",
            adminReply: review.adminReply || review.reply || review.adminResponse || "",
            date: review.date || review.createdAt || new Date().toISOString(),
        };
    };

    const loadReviews = useCallback(async () => {
        const headers = getHeaders();
        if (!headers) return;

        try {
            setIsLoading(true);
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/reviews`,
                { headers }
            );

            const payload = response.data ?? {};
            const reviewList = Array.isArray(payload)
                ? payload
                : payload.reviews ?? payload.data ?? [];

            setReviews(reviewList.map((review, index) => normalizeReview(review, index)));
        } catch (error) {
            console.error("Error loading reviews:", error);
            toast.error(error.response?.data?.message || "Failed to load reviews");
            setReviews([]);
        } finally {
            setIsLoading(false);
        }
    }, [getHeaders]);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    // Computed stats for metric cards
    const stats = useMemo(() => {
        const total = reviews.length;
        const pending = reviews.filter((r) => (r.approval || "pending") === "pending").length;
        const approved = reviews.filter((r) => r.approval === "approved").length;
        const rejected = reviews.filter((r) => r.approval === "rejected").length;
        return { total, pending, approved, rejected };
    }, [reviews]);

    const filteredReviews = useMemo(() => {
        return reviews.filter((review) => {
            const matchesStatus = filterStatus === "all" || (review.approval || "pending") === filterStatus;
            const matchesSearch =
                review.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.comment.toLowerCase().includes(searchQuery.toLowerCase());

            return matchesStatus && matchesSearch;
        });
    }, [reviews, filterStatus, searchQuery]);

    const openReviewModal = (review) => {
        setSelectedReview(review);
        setReviewForm({
            reviewId: review.reviewId,
            orderId: review.orderId,
            rating: review.rating,
            comment: review.comment,
            approval: review.approval || "pending",
            adminReply: review.adminReply || "",
        });
        setReviewModal(true);
    };

    const handleSaveReview = async () => {
        const headers = getHeaders();
        if (!headers || !selectedReview) return;

        const payload = {
            rating: Number(reviewForm.rating),
            comment: reviewForm.comment,
            approval: reviewForm.approval,
            adminReply: reviewForm.adminReply,
        };

        try {
            const response = await axios.patch(
                `${import.meta.env.VITE_BACKEND_URL}/api/reviews/${selectedReview._id}`,
                payload,
                { headers }
            );

            if (response.status >= 200 && response.status < 300) {
                setReviews((prev) =>
                    prev.map((review) =>
                        review._id === selectedReview._id
                            ? {
                                ...review,
                                rating: Number(reviewForm.rating),
                                comment: reviewForm.comment,
                                approval: reviewForm.approval,
                                adminReply: reviewForm.adminReply,
                            }
                            : review
                    )
                );

                toast.success("Review moderation updated successfully");
                setReviewModal(false);
            }
        } catch (error) {
            console.error("Error updating review:", error);
            toast.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Failed to save review moderation"
            );
        }
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center space-x-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                    star <= rating ? (
                        <FaStar key={star} className="w-4 h-4" />
                    ) : (
                        <FaRegStar key={star} className="w-4 h-4 text-gray-300" />
                    )
                ))}
            </div>
        );
    };

    const getStatusBadge = (status) => {
        const config = {
            approved: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: FaCheckCircle, label: "Approved" },
            rejected: { bg: "bg-rose-50 text-rose-700 border-rose-200", icon: FaTimesCircle, label: "Rejected" },
            pending: { bg: "bg-amber-50 text-amber-700 border-amber-200", icon: FaClock, label: "Pending" },
        };

        const item = config[status] || config.pending;
        const Icon = item.icon;

        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${item.bg}`}>
                <Icon className="w-3 h-3" />
                {item.label}
            </span>
        );
    };

    if (isLoading) {
        return <Loader />;
    }

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                            Review Moderation
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">
                            Manage customer feedback, update ratings, and respond to order reviews.
                        </p>
                    </div>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Reviews</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</h3>
                        </div>
                        <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center text-lg">
                            <FaCommentDots />
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Pending Review</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.pending}</h3>
                        </div>
                        <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center text-lg">
                            <FaClock />
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Approved</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.approved}</h3>
                        </div>
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-lg">
                            <FaCheckCircle />
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Rejected</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.rejected}</h3>
                        </div>
                        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center text-lg">
                            <FaTimesCircle />
                        </div>
                    </div>
                </div>

                {/* Control Panel: Search & Filters */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Status Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                        {[
                            { key: "all", label: "All Reviews" },
                            { key: "pending", label: "Pending" },
                            { key: "approved", label: "Approved" },
                            { key: "rejected", label: "Rejected" },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setFilterStatus(tab.key)}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${filterStatus === tab.key
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100 bg-slate-50/50"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Search Field */}
                    <div className="relative w-full md:w-72">
                        <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                        <input
                            type="text"
                            placeholder="Search customer, order, comment..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
                        />
                    </div>
                </div>

                {/* Table Data View */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    {filteredReviews.length === 0 ? (
                        <div className="py-16 text-center">
                            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
                                <FaFilter />
                            </div>
                            <h3 className="text-base font-semibold text-slate-800">No reviews found</h3>
                            <p className="text-slate-500 text-sm mt-1">Try adjusting your search query or filter settings.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[900px]">
                                <thead>
                                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-4">Order</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Rating</th>
                                        <th className="px-6 py-4">Comment</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Admin Reply</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                    {filteredReviews.map((review) => (
                                        <tr key={review._id} className="hover:bg-slate-50/50 transition">
                                            {/* Order ID */}
                                            <td className="px-6 py-4 font-semibold text-slate-900">
                                                <div className="flex items-center gap-2">
                                                    <FaShoppingBag className="text-slate-400 text-xs" />
                                                    {review.orderId}
                                                </div>
                                            </td>

                                            {/* Customer */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center font-medium text-xs">
                                                        {review.customerName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-800">{review.customerName}</div>
                                                        <div className="text-xs text-slate-400">{review.customerEmail}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Rating */}
                                            <td className="px-6 py-4">
                                                {renderStars(review.rating)}
                                            </td>

                                            {/* Comment */}
                                            <td className="px-6 py-4 max-w-[260px]">
                                                <p className="truncate text-slate-600" title={review.comment}>
                                                    {review.comment || <span className="text-slate-400 italic">No comment provided</span>}
                                                </p>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                {getStatusBadge(review.approval)}
                                            </td>

                                            {/* Admin Reply */}
                                            <td className="px-6 py-4 max-w-[220px]">
                                                {review.adminReply ? (
                                                    <p className="truncate text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60 text-xs">
                                                        {review.adminReply}
                                                    </p>
                                                ) : (
                                                    <span className="text-slate-400 text-xs italic">None</span>
                                                )}
                                            </td>

                                            {/* Action */}
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => openReviewModal(review)}
                                                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-3.5 py-2 rounded-xl transition shadow-sm"
                                                >
                                                    Moderate
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>

            {/* Moderation Modal */}
            {reviewModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 lg:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto transform transition-all">

                        {/* Modal Header */}
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">
                                    Moderate Review
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">Order #{selectedReview?.orderId}</p>
                            </div>
                            <button
                                onClick={() => setReviewModal(false)}
                                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
                            >
                                <FaTimes className="text-sm" />
                            </button>
                        </div>

                        {/* Customer Info Box */}
                        <div className="my-5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold">
                                    <FaUser className="text-xs" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800">{selectedReview?.customerName}</p>
                                    <p className="text-slate-400">{selectedReview?.customerEmail}</p>
                                </div>
                            </div>
                        </div>

                        {/* Form Body */}
                        <div className="space-y-5">
                            {/* Rating Selector */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                                    Rating Scale
                                </label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                            className={`p-2 rounded-xl border transition flex items-center justify-center ${reviewForm.rating >= star
                                                ? "bg-amber-50 border-amber-300 text-amber-500"
                                                : "bg-slate-50 border-slate-200 text-slate-300"
                                                }`}
                                        >
                                            <FaStar className="w-5 h-5" />
                                        </button>
                                    ))}
                                    <span className="text-sm font-bold text-slate-700 ml-2">
                                        {reviewForm.rating} / 5
                                    </span>
                                </div>
                            </div>

                            {/* Customer Comment */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                                    Customer Comment
                                </label>
                                <textarea
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    rows={3}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
                                />
                            </div>

                            {/* Admin Response */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                                    Admin Reply
                                </label>
                                <textarea
                                    value={reviewForm.adminReply}
                                    onChange={(e) => setReviewForm({ ...reviewForm, adminReply: e.target.value })}
                                    rows={3}
                                    placeholder="Write a public reply to this review..."
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
                                />
                            </div>

                            {/* Approval Status Toggle */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                                    Moderation Status
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setReviewForm({ ...reviewForm, approval: "approved" })}
                                        className={`py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 border transition ${reviewForm.approval === "approved"
                                            ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            }`}
                                    >
                                        <FaCheck className="text-xs" /> Approve
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setReviewForm({ ...reviewForm, approval: "pending" })}
                                        className={`py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 border transition ${reviewForm.approval === "pending"
                                            ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            }`}
                                    >
                                        <FaClock className="text-xs" /> Pending
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setReviewForm({ ...reviewForm, approval: "rejected" })}
                                        className={`py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 border transition ${reviewForm.approval === "rejected"
                                            ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            }`}
                                    >
                                        <FaTimes className="text-xs" /> Reject
                                    </button>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => setReviewModal(false)}
                                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-3 rounded-xl transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveReview}
                                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-3 rounded-xl transition shadow-sm"
                                >
                                    Save Moderation
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}