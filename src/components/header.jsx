import { useState } from "react";
import { BiCart, BiStore } from "react-icons/bi";
import { GiHamburgerMenu } from "react-icons/gi";
import { HiHome } from "react-icons/hi";
import { AiOutlineClose } from "react-icons/ai";
import { FaUser, FaSignOutAlt, FaSignInAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

export default function Header() {
	const navigate = useNavigate();
	const [isOpen, setIsOpen] = useState(false);
	const token = localStorage.getItem("token");

	return (
		<header className="h-[72px] md:h-[84px] w-full bg-[#0B0B0C]/95 backdrop-blur-md border-b border-[#2A2A2E] sticky top-0 z-50 shadow-[0_1px_0_0_rgba(255,255,255,0.03)] transition-all">
			<div className="max-w-7xl mx-auto h-full flex justify-between items-center px-4 md:px-8 lg:px-12">
				{isOpen && (
					<div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm md:hidden">
						<div className="h-full w-[280px] sm:w-[320px] bg-[#0F0F11] border-r border-[#2A2A2E] flex flex-col justify-between shadow-2xl ml-auto">
							<div>
								<div className="h-[72px] bg-[#0B0B0C] border-b border-[#2A2A2E] flex items-center justify-between px-6">
									<div
										className="flex items-baseline gap-1.5 cursor-pointer"
										onClick={() => {
											setIsOpen(false);
											navigate("/");
										}}
									>
										<span className="font-serif italic text-xl font-bold text-white tracking-tight leading-none">
											FOOD
										</span>
										<span className="text-[10px] font-semibold tracking-[0.25em] text-neutral-500">
											STORE
										</span>
									</div>
									<button
										onClick={() => setIsOpen(false)}
										className="text-neutral-500 hover:text-[#E1743C] text-xl transition-colors"
									>
										<AiOutlineClose />
									</button>
								</div>
								<nav className="flex flex-col p-5 gap-1">
									<button
										className="flex items-center gap-4 text-neutral-300 hover:text-white hover:bg-[#1A1A1D] p-3 rounded-md text-[15px] font-medium transition-all"
										onClick={() => {
											setIsOpen(false);
											navigate("/");
										}}
									>
										<HiHome className="text-lg text-[#E1743C]" />
										Home
									</button>
									<button
										className="flex items-center gap-4 text-neutral-300 hover:text-white hover:bg-[#1A1A1D] p-3 rounded-md text-[15px] font-medium transition-all"
										onClick={() => {
											setIsOpen(false);
											navigate("/products");
										}}
									>
										<BiStore className="text-lg text-[#E1743C]" />
										Products
									</button>
									<button
										className="flex items-center gap-4 text-neutral-300 hover:text-white hover:bg-[#1A1A1D] p-3 rounded-md text-[15px] font-medium transition-all"
										onClick={() => {
											setIsOpen(false);
											navigate("/cart");
										}}
									>
										<BiCart className="text-lg text-[#E1743C]" />
										Cart
									</button>
								</nav>
							</div>
							<div className="p-5 border-t border-[#2A2A2E]">
								{token ? (
									<div className="flex flex-col gap-1">
										<button
											className="flex items-center gap-4 text-neutral-300 hover:text-white hover:bg-[#1A1A1D] p-3 rounded-md text-[15px] font-medium transition-all"
											onClick={() => {
												setIsOpen(false);
												navigate("/profile");
											}}
										>
											<FaUser className="text-base text-[#E1743C]" />
											Profile
										</button>
										<button
											className="flex items-center gap-4 text-red-500 hover:text-red-400 hover:bg-red-950/20 p-3 rounded-md text-[15px] font-medium transition-all"
											onClick={() => {
												localStorage.removeItem("token");
												setIsOpen(false);
												navigate("/login");
											}}
										>
											<FaSignOutAlt className="text-base" />
											Logout
										</button>
									</div>
								) : (
									<button
										className="w-full flex items-center justify-center gap-2 bg-[#E1743C] hover:bg-[#C9622E] text-white py-3 rounded-md text-[15px] font-semibold transition shadow-lg shadow-[#E1743C]/20"
										onClick={() => {
											setIsOpen(false);
											navigate("/login");
										}}
									>
										<FaSignInAlt className="text-base" />
										Login
									</button>
								)}
							</div>
						</div>
					</div>
				)}
				<div
					className="flex items-center cursor-pointer group"
					onClick={() => navigate("/")}
				>
					<h1 className="flex items-baseline gap-1.5 leading-none">
						<span className="text-2xl md:text-3xl font-bold text-white tracking-tight transition-colors duration-200 group-hover:text-[#E1743C]">
							FOOD
						</span>
						<span className="text-[11px] md:text-xs font-semibold tracking-[0.3em] text-neutral-500">
							STORE
						</span>
					</h1>
				</div>
				<nav className="hidden md:flex items-center gap-9">
					<Link
						to="/"
						className="relative text-neutral-400 hover:text-white text-sm font-medium tracking-wide transition duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-0 after:bg-[#E1743C] after:transition-all after:duration-300 hover:after:w-full"
					>
						Home
					</Link>
					<Link
						to="/products"
						className="relative text-neutral-400 hover:text-white text-sm font-medium tracking-wide transition duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-0 after:bg-[#E1743C] after:transition-all after:duration-300 hover:after:w-full"
					>
						Products
					</Link>
					<Link
						to="/reviews"
						className="relative text-neutral-400 hover:text-white text-sm font-medium tracking-wide transition duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-0 after:bg-[#E1743C] after:transition-all after:duration-300 hover:after:w-full"
					>
						Reviews
					</Link>
					<Link
						to="/about-us"
						className="relative text-neutral-400 hover:text-white text-sm font-medium tracking-wide transition duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-0 after:bg-[#E1743C] after:transition-all after:duration-300 hover:after:w-full"
					>
						About Us
					</Link>
					<Link
						to="/contact-us"
						className="relative text-neutral-400 hover:text-white text-sm font-medium tracking-wide transition duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-0 after:bg-[#E1743C] after:transition-all after:duration-300 hover:after:w-full"
					>
						Contact
					</Link>
				</nav>
				<div className="flex items-center gap-3 md:gap-5">
					<Link
						to="/cart"
						className="text-neutral-400 hover:text-white text-xl transition relative p-2 rounded-full hover:bg-[#1A1A1D] group"
					>
						<BiCart />
						<span className="absolute top-0 right-0 bg-[#E1743C] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border-2 border-[#0B0B0C] group-hover:scale-110 transition-transform">
							0
						</span>
					</Link>

					<div className="hidden sm:flex items-center gap-3">
						{token ? (
							<>
								<Link
									to="/profile"
									className="text-neutral-400 hover:text-white text-sm font-medium flex items-center gap-2 transition"
								>
									<FaUser className="text-[#E1743C]" /> Profile
								</Link>
								<button
									className="bg-transparent hover:bg-[#1A1A1D] text-neutral-300 hover:text-white text-sm font-medium px-4 py-2 rounded-md border border-[#2A2A2E] transition"
									onClick={() => {
										localStorage.removeItem("token");
										navigate("/login");
									}}
								>
									Logout
								</button>
							</>
						) : (
							<Link
								to="/login"
								className="bg-[#E1743C] hover:bg-[#C9622E] text-white text-sm font-semibold px-5 py-2 rounded-md transition duration-200 shadow-md shadow-[#E1743C]/20"
							>
								Login
							</Link>
						)}
					</div>
					<button
						className="text-neutral-300 hover:text-white text-xl md:hidden p-1.5 rounded-md hover:bg-[#1A1A1D] transition"
						onClick={() => setIsOpen(true)}
					>
						<GiHamburgerMenu />
					</button>
				</div>
			</div>
		</header>
	);
}