import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="bg-[#0B0B0C] text-white py-12 px-4 md:px-8 lg:px-16 mt-16 border-t border-[#2A2A2E]">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                    {/* About Section */}
                    <div>
                        <h3 className="flex items-baseline gap-1.5 mb-4">
                            <span className="font-serif text-2xl font-bold text-white tracking-tight">
                                FOOD
                            </span>
                            <span className="text-[10px] font-semibold tracking-[0.3em] text-neutral-500">
                                STORE
                            </span>
                        </h3>
                        <p className="text-neutral-400 text-sm">
                            Your trusted online shopping destination for quality products at great prices.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold mb-4 text-white">Quick Links</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/products" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/cart" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Cart
                                </Link>
                            </li>
                            <li>
                                <Link to="/profile" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Profile
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold mb-4 text-white">Support</h4>
                        <ul className="space-y-2">
                            <li>
                                <a href="#" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Contact Us
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    FAQ
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Returns
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-neutral-400 hover:text-[#E1743C] transition">
                                    Shipping
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold mb-4 text-white">Follow Us</h4>
                        <div className="flex gap-4 mb-4">
                            <a
                                href="#"
                                className="text-xl text-neutral-400 hover:text-[#E1743C] transition transform hover:scale-110"
                            >
                                <FaFacebook />
                            </a>
                            <a
                                href="#"
                                className="text-xl text-neutral-400 hover:text-[#E1743C] transition transform hover:scale-110"
                            >
                                <FaTwitter />
                            </a>
                            <a
                                href="#"
                                className="text-xl text-neutral-400 hover:text-[#E1743C] transition transform hover:scale-110"
                            >
                                <FaInstagram />
                            </a>
                            <a
                                href="#"
                                className="text-xl text-neutral-400 hover:text-[#E1743C] transition transform hover:scale-110"
                            >
                                <FaLinkedin />
                            </a>
                        </div>
                        <input
                            type="email"
                            placeholder="Your email"
                            className="w-full px-3 py-2 rounded-md bg-[#16171A] border border-[#2A2A2E] text-white text-sm placeholder:text-neutral-500 focus:outline-none focus:border-[#E1743C] transition"
                        />
                        <button className="w-full mt-2 bg-[#E1743C] hover:bg-[#C9622E] transition py-2 rounded-md text-white font-semibold text-sm">
                            Subscribe
                        </button>
                    </div>
                </div>
                <hr className="border-[#2A2A2E] my-6" />
                <div className="flex flex-col sm:flex-row justify-between items-center text-neutral-500 text-sm">
                    <p>&copy; 2024 CBC Store. All rights reserved.</p>
                    <div className="flex gap-6 mt-4 sm:mt-0">
                        <a href="#" className="hover:text-[#E1743C] transition">
                            Privacy Policy
                        </a>
                        <a href="#" className="hover:text-[#E1743C] transition">
                            Terms of Service
                        </a>
                        <a href="#" className="hover:text-[#E1743C] transition">
                            Cookies
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}