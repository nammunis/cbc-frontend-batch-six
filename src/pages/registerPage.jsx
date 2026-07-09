import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

export default function RegisterPage() {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    function register() {
        // Validation
        if (!firstName.trim()) {
            toast.error("First name is required");
            return;
        }
        if (!lastName.trim()) {
            toast.error("Last name is required");
            return;
        }
        if (!email.trim()) {
            toast.error("Email is required");
            return;
        }
        if (!password) {
            toast.error("Password is required");
            return;
        }
        if (password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (!phone.trim()) {
            toast.error("Phone number is required");
            return;
        }

        setIsLoading(true);

        axios
            .post(import.meta.env.VITE_BACKEND_URL + "/user/", {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.toLowerCase().trim(),
                password: password,
                phone: phone.trim(),
            })
            .then((response) => {
                console.log(response.data);
                toast.success("Registration successful! Please login.");
                navigate("/login");
            })
            .catch((error) => {
                console.error(error);
                if (error.response?.data?.message) {
                    toast.error(error.response.data.message);
                } else {
                    toast.error("Registration failed. Please try again.");
                }
            })
            .finally(() => {
                setIsLoading(false);
            });
    }

    return (
        <div className="w-full min-h-screen bg-[#0B0B0C] flex justify-center items-center relative py-10">
            <div className="w-[90%] max-w-[480px] bg-[#121214] border border-neutral-800 shadow-2xl rounded-[24px] relative gap-5 text-white flex flex-col items-center justify-center px-8 py-10">
                <h1 className="flex items-baseline gap-1.5 mb-2">
                    <span className="font-serif text-3xl font-bold text-white tracking-tight">
                        FOOD
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.3em] text-neutral-400">
                        STORE
                    </span>
                </h1>
                <p className="text-neutral-400 text-sm -mt-2 mb-2">
                    Join us to start shopping
                </p>

                <div className="w-full flex flex-col gap-4">
                    <div className="flex gap-3 w-full">
                        <div className="w-1/2 flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-neutral-300">
                                First Name
                            </label>
                            <input
                                type="text"
                                placeholder="First Name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                            />
                        </div>

                        <div className="w-1/2 flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-neutral-300">
                                Last Name
                            </label>
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                            />
                        </div>
                    </div>
                    <div className="w-full flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-neutral-300">
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                        />
                    </div>

                    <div className="w-full flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-neutral-300">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            placeholder="Enter your phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                        />
                    </div>

                    <div className="w-full flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-neutral-300">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="Min 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                        />
                    </div>
                    <div className="w-full flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-neutral-300">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition placeholder:text-neutral-600 text-sm"
                        />
                    </div>
                    <button
                        onClick={register}
                        disabled={isLoading}
                        className="w-full h-[46px] bg-[#E1743C] rounded-xl text-white font-semibold text-base mt-3 hover:bg-[#C9622E] transition-all duration-300 shadow-lg shadow-[#E1743C]/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? "Creating Account..." : "Create Account"}
                    </button>
                    <p className="text-neutral-400 text-sm text-center mt-1">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-[#E1743C] hover:text-[#C9622E] transition font-medium"
                        >
                            Login here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}