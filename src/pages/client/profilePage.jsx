import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { FaUser, FaPhone, FaEnvelope, FaSignOutAlt, FaEdit, FaTimes } from "react-icons/fa";
import Loader from "../../components/loader";
import ReviewForm from "../../components/reviewForm";

export default function ProfilePage() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [reviewsByOrder, setReviewsByOrder] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [reviewingOrder, setReviewingOrder] = useState(null);
    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [otpCode, setOtpCode] = useState("");
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
    const [editForm, setEditForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
    });

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please login first");
            navigate("/login");
            return;
        }

        const headers = { Authorization: `Bearer ${token}` };

        const loadProfileAndOrders = async () => {
            let profileData = null;

            try {
                const profileResponse = await axios.get(import.meta.env.VITE_BACKEND_URL + "/user/", {
                    headers,
                });

                profileData = profileResponse.data ?? {};
                setUser(profileData);
                setEditForm({
                    firstName: profileData.firstName ?? "",
                    lastName: profileData.lastName ?? "",
                    email: profileData.email ?? "",
                    phone: profileData.phone ?? "",
                });
            } catch (error) {
                console.error(error);
                toast.error("Failed to load profile");
                setIsLoading(false);
                return;
            }

            const orderEndpoints = [
                `${import.meta.env.VITE_BACKEND_URL}/api/orders?page=1&limit=10`,
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/1/10`,
            ];

            let loadedOrders = null;
            for (const endpoint of orderEndpoints) {
                try {
                    const ordersResponse = await axios.get(endpoint, { headers });
                    const payload = ordersResponse.data ?? {};
                    loadedOrders = Array.isArray(payload)
                        ? payload
                        : payload.orders ?? payload.data ?? [];
                    break;
                } catch (error) {
                    if (error?.response?.status !== 404) {
                        console.error(error);
                        break;
                    }
                }
            }

            if (loadedOrders == null) {
                setOrders([]);
            } else {
                setOrders(loadedOrders);
            }

            const reviewEndpoints = [
                `${import.meta.env.VITE_BACKEND_URL}/api/reviews/my`,
                `${import.meta.env.VITE_BACKEND_URL}/api/reviews?limit=200`,
            ];

            let loadedReviews = [];
            let loadedFromMyEndpoint = false;
            for (const endpoint of reviewEndpoints) {
                try {
                    const reviewsResponse = await axios.get(endpoint, { headers });
                    const payload = reviewsResponse.data ?? {};
                    const reviewList = Array.isArray(payload)
                        ? payload
                        : payload.reviews ?? payload.data ?? [];
                    loadedReviews = Array.isArray(reviewList) ? reviewList : [];
                    loadedFromMyEndpoint = endpoint.endsWith("/api/reviews/my");
                    break;
                } catch (error) {
                    if (error?.response?.status !== 404) {
                        console.error(error);
                        break;
                    }
                }
            }

            if (loadedReviews.length > 0) {
                const profileUserId = String(profileData?._id ?? profileData?.id ?? "");
                const profileEmail = String(profileData?.email ?? "").toLowerCase();

                const ownReviews = loadedFromMyEndpoint
                    ? loadedReviews
                    : loadedReviews.filter((review) => {
                        if (!profileUserId && !profileEmail) {
                            return true;
                        }

                        const reviewUserId = String(review.userId ?? review.user?._id ?? "");
                        const reviewEmail = String(review.email ?? review.userEmail ?? review.user?.email ?? "").toLowerCase();

                        return (
                            (profileUserId && reviewUserId && reviewUserId === profileUserId) ||
                            (profileEmail && reviewEmail && reviewEmail === profileEmail)
                        );
                    });

                const reviewMap = ownReviews.reduce((acc, review) => {
                    const reviewOrderId = String(review.orderId ?? review.orderID ?? "");
                    if (reviewOrderId) {
                        acc[reviewOrderId] = review;
                    }
                    return acc;
                }, {});
                setReviewsByOrder(reviewMap);
            }

            setIsLoading(false);
        };

        loadProfileAndOrders();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        toast.success("Logged out successfully");
        navigate("/login");
    };

    const handleEditUser = () => {
        const token = localStorage.getItem("token");
        axios
            .put(import.meta.env.VITE_BACKEND_URL + "/user/update-profile", editForm, {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then(() => {
                toast.success("Profile updated successfully");
                setUser({ ...user, ...editForm });
                setIsEditModalOpen(false);
            })
            .catch((error) => {
                console.error(error);
                toast.error("Failed to update profile");
            });
    };

    const sendVerificationOtp = async () => {
        if (!user?.email) {
            toast.error("Email not found. Please refresh and try again.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please login first");
            navigate("/login");
            return;
        }

        setIsSendingOtp(true);
        try {
            const response = await axios.post(
                import.meta.env.VITE_BACKEND_URL + "/user/send-OTP",
                { email: user.email },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const message = response?.data?.message || "OTP sent to your email";
            toast.success(message);
        } catch (error) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to send OTP");
        } finally {
            setIsSendingOtp(false);
        }
    };

    const openVerifyModal = async () => {
        if (user?.isEmailVerified) {
            return;
        }
        setOtpCode("");
        setIsVerifyModalOpen(true);
        await sendVerificationOtp();
    };

    const handleVerifyEmail = async () => {
        if (!otpCode.trim()) {
            toast.error("Please enter OTP");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please login first");
            navigate("/login");
            return;
        }

        setIsVerifyingOtp(true);
        try {
            await axios.post(
                import.meta.env.VITE_BACKEND_URL + "/user/verify-email",
                { otp: otpCode.trim() },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setUser((prev) => ({ ...(prev || {}), isEmailVerified: true }));
            setIsVerifyModalOpen(false);
            setOtpCode("");
            toast.success("Email verified successfully!");
        } catch (error) {
            console.error(error);
            toast.error(error?.response?.data?.message || "Failed to verify email");
        } finally {
            setIsVerifyingOtp(false);
        }
    };

    const hasReviewForOrder = (order) => {
        const possibleKeys = [
            String(order?.orderID ?? ""),
            String(order?.orderId ?? ""),
            String(order?._id ?? ""),
        ].filter(Boolean);

        const hasMappedReview = possibleKeys.some((key) => reviewsByOrder[key]);
        if (hasMappedReview) {
            return true;
        }

        // Fallback for APIs that include review/rating directly in order payload.
        if (typeof order?.review === "string" && order.review.trim().length > 0) {
            return true;
        }

        if (Number(order?.rating ?? 0) > 0) {
            return true;
        }

        return false;
    };

    if (isLoading) {
        return <Loader />;
    }

    const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase();

    return (
        <div className="min-h-screen bg-neutral-50 py-10 px-4 sm:px-8 lg:px-16">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
                <aside className="lg:sticky lg:top-24 h-fit">
                    <div className="bg-[#0B0B0C] text-white rounded-2xl p-6 mb-4">
                        <div className="flex flex-col items-center text-center">
                            <div className="h-20 w-20 rounded-full bg-[#E1743C] flex items-center justify-center text-2xl font-bold mb-4">
                                {initials || <FaUser />}
                            </div>
                            <h1 className="text-xl font-bold">
                                {user?.firstName} {user?.lastName}
                            </h1>
                            <p className="text-neutral-400 text-sm mt-1 break-all">{user?.email}</p>

                            {user?.isEmailVerified ? (
                                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-green-500/10 text-green-400">
                                    ✓ Verified
                                </span>
                            ) : (
                                <button
                                    onClick={openVerifyModal}
                                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition"
                                >
                                    ⚠ Not Verified (Click to verify)
                                </button>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t border-neutral-800 space-y-3 text-sm">
                            <div className="flex items-center gap-3 text-neutral-300">
                                <FaPhone className="text-[#E1743C]" />
                                <span>{user?.phone || "—"}</span>
                            </div>
                            <div className="flex items-center gap-3 text-neutral-300">
                                <FaEnvelope className="text-[#E1743C]" />
                                <span className="break-all">{user?.email}</span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-2">
                            <button
                                onClick={() => setIsEditModalOpen(true)}
                                className="flex items-center justify-center gap-2 bg-[#E1743C] hover:bg-[#C9622E] text-white font-semibold py-3 rounded-lg transition"
                            >
                                <FaEdit /> Edit Profile
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex items-center justify-center gap-2 bg-transparent border border-neutral-700 hover:border-red-500 hover:text-red-400 text-neutral-300 font-semibold py-3 rounded-lg transition"
                            >
                                <FaSignOutAlt /> Logout
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-neutral-100 p-5 text-center">
                        <p className="text-3xl font-bold text-[#0B0B0C]">{orders.length}</p>
                        <p className="text-neutral-500 text-sm mt-1">Total Orders</p>
                    </div>
                </aside>
                <main>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[#0B0B0C]">My Orders</h2>
                    </div>

                    {orders.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-neutral-100 py-16 text-center">
                            <p className="text-neutral-500 text-lg">No orders yet. Start shopping now!</p>
                        </div>
                    ) : (
                        <div className="relative">
                            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-neutral-200 hidden sm:block" />

                            <div className="space-y-4">
                                {orders.map((order, index) => {
                                    const alreadyReviewed = hasReviewForOrder(order);

                                    return (
                                        <div
                                            key={order._id || order.orderID || order.orderId || index}
                                            className="relative sm:pl-10"
                                        >
                                            <span className="hidden sm:flex absolute left-0 top-5 h-8 w-8 rounded-full bg-[#0B0B0C] text-white items-center justify-center text-xs font-bold">
                                                {index + 1}
                                            </span>

                                            <div className="bg-white rounded-2xl border border-neutral-100 p-5 hover:shadow-lg transition">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                                    <div className="flex flex-wrap gap-x-8 gap-y-3">
                                                        <div>
                                                            <p className="text-neutral-400 text-xs uppercase tracking-wide">Order ID</p>
                                                            <p className="font-bold text-[#0B0B0C]">{order.orderID || order.orderId || "-"}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-neutral-400 text-xs uppercase tracking-wide">Date</p>
                                                            <p className="font-semibold text-neutral-700">
                                                                {new Date(order.date).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-neutral-400 text-xs uppercase tracking-wide">Items</p>
                                                            <p className="font-semibold text-neutral-700">{order.items?.length || 0}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-neutral-400 text-xs uppercase tracking-wide">Total</p>
                                                            <p className="font-bold text-[#E1743C]">
                                                                LKR {order.total?.toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-start sm:items-end gap-2">
                                                        <span
                                                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${order.status === "pending"
                                                                ? "bg-yellow-100 text-yellow-800"
                                                                : order.status === "active"
                                                                    ? "bg-blue-100 text-blue-800"
                                                                    : order.status === "approved"
                                                                        ? "bg-indigo-100 text-indigo-800"
                                                                        : order.status === "completed"
                                                                            ? "bg-green-100 text-green-800"
                                                                            : "bg-gray-100 text-gray-800"
                                                                }`}
                                                        >
                                                            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                                                        </span>
                                                        {((order.status || "").toLowerCase() === "approved" || (order.status || "").toLowerCase() === "completed") && (
                                                            !alreadyReviewed && (
                                                                <button
                                                                    onClick={() => setReviewingOrder(order)}
                                                                    className="text-xs font-semibold text-[#E1743C] hover:text-[#C9622E] transition"
                                                                >
                                                                    ★ Add Review
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </main>
                {isEditModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold text-[#0B0B0C]">Edit Profile</h3>
                                <button
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="text-neutral-500 hover:text-neutral-800 text-3xl"
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                        First Name
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.firstName}
                                        onChange={(e) =>
                                            setEditForm({ ...editForm, firstName: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                        Last Name
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.lastName}
                                        onChange={(e) =>
                                            setEditForm({ ...editForm, lastName: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={editForm.email}
                                        onChange={(e) =>
                                            setEditForm({ ...editForm, email: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={editForm.phone}
                                        onChange={(e) =>
                                            setEditForm({ ...editForm, phone: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                                    />
                                </div>

                                <div className="flex gap-3 mt-8 pt-4 border-t-2 border-neutral-200">
                                    <button
                                        onClick={handleEditUser}
                                        className="flex-1 bg-[#E1743C] hover:bg-[#C9622E] text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                                    >
                                        Save Changes
                                    </button>
                                    <button
                                        onClick={() => setIsEditModalOpen(false)}
                                        className="flex-1 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-bold py-3 rounded-lg transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {reviewingOrder && (
                    <ReviewForm
                        orderId={reviewingOrder.orderID || reviewingOrder.orderId}
                        productId={reviewingOrder.items?.[0]?.productId || ""}
                        productName={reviewingOrder.items?.[0]?.name || "Product"}
                        initialReview={reviewsByOrder[String(reviewingOrder.orderID || reviewingOrder.orderId || "")] || null}
                        onReviewSubmitted={(savedReview) => {
                            const targetOrderId = String(reviewingOrder.orderID || reviewingOrder.orderId || "");
                            if (targetOrderId) {
                                setReviewsByOrder((prev) => ({
                                    ...prev,
                                    [targetOrderId]: {
                                        ...(prev[targetOrderId] || {}),
                                        ...(savedReview || {}),
                                        orderId: targetOrderId,
                                        comment: savedReview?.comment ?? prev[targetOrderId]?.comment ?? "",
                                        rating: savedReview?.rating ?? prev[targetOrderId]?.rating ?? 5,
                                        approval: savedReview?.approval ?? "pending",
                                    },
                                }));
                            }
                            setReviewingOrder(null);
                            toast.success("Review sent for admin approval");
                        }}
                        onClose={() => setReviewingOrder(null)}
                    />
                )}

                {isVerifyModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-2xl font-bold text-[#0B0B0C]">Verify Email</h3>
                                <button
                                    onClick={() => setIsVerifyModalOpen(false)}
                                    className="text-neutral-500 hover:text-neutral-800 text-3xl"
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            <p className="text-sm text-neutral-600 mb-4">
                                We sent a 6-digit OTP to <span className="font-semibold">{user?.email}</span>.
                            </p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                        Enter OTP
                                    </label>
                                    <input
                                        type="text"
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                        placeholder="Enter 6-digit OTP"
                                        className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={handleVerifyEmail}
                                        disabled={isVerifyingOtp}
                                        className="flex-1 bg-[#E1743C] hover:bg-[#C9622E] text-white font-bold py-3 rounded-lg transition disabled:opacity-60"
                                    >
                                        {isVerifyingOtp ? "Verifying..." : "Verify"}
                                    </button>
                                    <button
                                        onClick={sendVerificationOtp}
                                        disabled={isSendingOtp}
                                        className="flex-1 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-bold py-3 rounded-lg transition disabled:opacity-60"
                                    >
                                        {isSendingOtp ? "Sending..." : "Resend OTP"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}