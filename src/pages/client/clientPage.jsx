import { Route, Routes } from "react-router-dom";
import HomePage from "../homePage";
import ProductsPage from "./productsPage";
import ProductOverViewPage from "./productOverView";
import CartPage from "./cart";
import CheckoutPage from "./checkoutPage";
import ReviewsPage from "../reviewsPage";

export default function ClientWebPage() {
	return (
		<div className="w-full">
			<Routes path="/">
				<Route path="/" element={<HomePage />} />
				<Route path="/products" element={<ProductsPage />} />
				<Route path="/reviews" element={<ReviewsPage />} />
				<Route path="/about-us" element={<AboutUsPage />} />
				<Route path="/contact-us" element={<ContactUsPage />} />
				<Route path="/cart" element={<CartPage />} />
				<Route path="/overview/:productId" element={<ProductOverViewPage />} />
				<Route path="/checkout" element={<CheckoutPage />} />
				<Route path="/*" element={<NotFoundPage />} />
			</Routes>
		</div>
	);
}


function AboutUsPage() {
	return (
		<div className="min-h-screen px-4 sm:px-8 lg:px-16 py-16">
			<div className="max-w-4xl mx-auto">
				<h1 className="text-5xl font-bold text-accent mb-8">About Us</h1>
				<p className="text-lg text-gray-600 leading-relaxed">
					Welcome to Food Store Store, your trusted online shopping destination. We are committed to providing high-quality products and excellent customer service.
				</p>
			</div>
		</div>
	);
}

function ContactUsPage() {
	return (
		<div className="min-h-screen px-4 sm:px-8 lg:px-16 py-16">
			<div className="max-w-4xl mx-auto">
				<h1 className="text-5xl font-bold text-accent mb-8">Contact Us</h1>
				<p className="text-lg text-gray-600">
					Email: shehannsd@gmail.com | Phone: +94 70 573 9338
				</p>
			</div>
		</div>
	);
}

function NotFoundPage() {
	return (
		<div className="min-h-screen flex items-center justify-center flex-col gap-4">
			<h1 className="text-6xl font-bold text-accent">404</h1>
			<p className="text-2xl text-gray-600">Page Not Found</p>
		</div>
	);
}
