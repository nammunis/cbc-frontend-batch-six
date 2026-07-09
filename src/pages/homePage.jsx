import { useNavigate } from "react-router-dom";
import { BiArrowBack } from "react-icons/bi";
import { FaShoppingCart, FaHeadset, FaTruck, FaShieldAlt } from "react-icons/fa";
import CustomerReviews from "../components/customerReviews";
import axios from "axios";
import { useEffect, useState } from "react";
import Loader from "../components/loader";

export default function HomePage() {
    const navigate = useNavigate();
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);

    useEffect(() => {
        axios
            .get(import.meta.env.VITE_BACKEND_URL + "/api/products")
            .then((res) => {
                setFeaturedProducts(res.data.slice(0, 4));
                setLoadingProducts(false);
            })
            .catch(() => setLoadingProducts(false));
    }, []);

    return (
        <div className="w-full bg-white">
            <section className="w-full h-auto md:h-[600px] bg-[#0B0B0C] text-white flex flex-col md:flex-row items-center justify-between px-4 sm:px-8 lg:px-16 md:py-0 relative overflow-hidden">
                <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#E1743C]/20 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#B34A22]/10 blur-3xl" />

                <div className="w-full md:w-1/2 flex flex-col justify-center gap-6 mb-8 md:mb-0 relative">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                        Welcome to{" "}
                        <span className="font-serif text-[#E1743C]">
                            FOOD STORE
                        </span>
                    </h1>
                    <p className="text-lg sm:text-xl text-neutral-400">
                        Discover amazing products at unbeatable prices. Shop now and enjoy fast delivery to your doorstep.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={() => navigate("/products")}
                            className="bg-[#E1743C] hover:bg-[#C9622E] text-white font-bold py-3 px-8 rounded-lg transition transform hover:scale-105 text-lg shadow-lg shadow-[#E1743C]/20"
                        >
                            Shop Now
                        </button>
                        <button
                            onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                            className="border-2 border-neutral-700 text-white font-bold py-3 px-8 rounded-lg hover:border-[#E1743C] hover:text-[#E1743C] transition text-lg"
                        >
                            Learn More
                        </button>
                    </div>
                </div>
                <div className="w-full md:w-1/2 flex items-center justify-center relative">
                    <img
                        src="wc-img.png"
                        alt="Shopping"
                        className="w-[80%]  max-w-md md:max-w-full rounded-lg  "
                    />
                </div>
            </section>

            <section className="w-full px-4 sm:px-8 lg:px-16 py-16 md:py-24 bg-white">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-4xl sm:text-5xl font-bold text-center mb-16 text-[#0B0B0C]">
                        Why Choose Us?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        <div className="flex flex-col items-center text-center p-6 rounded-lg hover:shadow-lg transition">
                            <div className="bg-[#FDEEE5] p-4 rounded-full mb-4">
                                <FaShoppingCart className="text-[#E1743C] text-3xl" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0B0B0C] mb-2">Wide Selection</h3>
                            <p className="text-neutral-500">
                                Browse through thousands of products in various categories.
                            </p>
                        </div>

                        <div className="flex flex-col items-center text-center p-6 rounded-lg hover:shadow-lg transition">
                            <div className="bg-[#FDEEE5] p-4 rounded-full mb-4">
                                <FaTruck className="text-[#E1743C] text-3xl" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0B0B0C] mb-2">Fast Delivery</h3>
                            <p className="text-neutral-500">
                                Get your orders delivered quickly to your doorstep.
                            </p>
                        </div>
                        <div className="flex flex-col items-center text-center p-6 rounded-lg hover:shadow-lg transition">
                            <div className="bg-[#FDEEE5] p-4 rounded-full mb-4">
                                <FaShieldAlt className="text-[#E1743C] text-3xl" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0B0B0C] mb-2">Secure Payment</h3>
                            <p className="text-neutral-500">
                                Your transactions are protected with latest encryption.
                            </p>
                        </div>
                        <div className="flex flex-col items-center text-center p-6 rounded-lg hover:shadow-lg transition">
                            <div className="bg-[#FDEEE5] p-4 rounded-full mb-4">
                                <FaHeadset className="text-[#E1743C] text-3xl" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0B0B0C] mb-2">24/7 Support</h3>
                            <p className="text-neutral-500">
                                Our customer support team is always ready to help.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <section className="w-full px-4 sm:px-8 lg:px-16 py-16 md:py-24 bg-neutral-50">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-4xl sm:text-5xl font-bold text-center mb-12 text-[#0B0B0C]">
                        Featured Products
                    </h2>
                    {loadingProducts ? (
                        <Loader />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {featuredProducts.map((product) => (
                                <div
                                    key={product.productId}
                                    className="bg-white rounded-lg shadow-md hover:shadow-xl transition transform hover:scale-105 overflow-hidden cursor-pointer border border-neutral-100"
                                    onClick={() => navigate("/overview/" + product.productId)}
                                >
                                    <div className="w-full h-48 bg-neutral-100 overflow-hidden">
                                        {product.images && product.images.length > 0 ? (
                                            <img
                                                src={product.images[0]}
                                                alt={product.productName}
                                                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-neutral-200 text-neutral-500">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-lg font-bold text-[#0B0B0C] mb-2 line-clamp-2">
                                            {product.productName}
                                        </h3>
                                        <p className="text-neutral-500 text-sm mb-4 line-clamp-2">
                                            {product.description}
                                        </p>
                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                {product.labelledPrice > product.price && (
                                                    <span className="text-sm text-neutral-400 line-through">
                                                        LKR {product.labelledPrice.toLocaleString()}
                                                    </span>
                                                )}
                                                <span className="text-2xl font-bold text-[#E1743C]">
                                                    LKR {product.price.toLocaleString()}
                                                </span>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate("/overview/" + product.productId);
                                                }}
                                                className="bg-[#0B0B0C] text-white px-3 py-2 rounded hover:bg-[#E1743C] transition"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
            <CustomerReviews />
            <section className="w-full px-4 sm:px-8 lg:px-16 py-16 md:py-24 bg-[#0B0B0C] text-white relative overflow-hidden">
                <div className="pointer-events-none absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-[#E1743C]/15 blur-3xl" />
                <div className="max-w-4xl mx-auto text-center relative">
                    <h2 className="text-4xl sm:text-5xl font-bold mb-6">
                        Ready to Shop?
                    </h2>
                    <p className="text-xl text-neutral-400 mb-8">
                        Join thousands of satisfied customers and start shopping today!
                    </p>
                    <button
                        onClick={() => navigate("/products")}
                        className="bg-[#E1743C] hover:bg-[#C9622E] text-white font-bold py-4 px-10 rounded-lg text-lg transition transform hover:scale-105 shadow-lg shadow-[#E1743C]/20"
                    >
                        Explore Our Products
                    </button>
                </div>
            </section>
        </div>
    );
}