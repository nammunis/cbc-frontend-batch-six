import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const googleLogin = useGoogleLogin({
        onSuccess: (response) => {
            axios.post(import.meta.env.VITE_BACKEND_URL + "/user/google-login", {
                token: response.access_token
            }).then(
                (response) => {
                    console.log(response.data)
                    localStorage.setItem("token", response.data.token)
                    toast.success("Login successful")
                    if (response.data.role == "admin") {
                        navigate("/admin")
                    } else if (response.data.role == "user") {
                        navigate("/")
                    }
                }
            ).catch(
                () => {
                    toast.error("google login failed")
                }
            )
        }
    })

    function login() {
        console.log(email, password)
        axios.post(import.meta.env.VITE_BACKEND_URL + "/user/login", {
            email: email.toLowerCase(),
            password: password
        }).then(
            (response) => {
                console.log(response.data)
                localStorage.setItem("token", response.data.token)

                // const token = localStorage.getItem("token")
                toast.success("login successful")
                if (response.data.role == "admin") {

                    //window.location.href = "/admin"
                    navigate("/admin")

                } else if (response.data.role == "user") {

                    //window.location.href = "/"
                    navigate("/")

                }
            }
        ).catch(
            (error) => {
                console.log(error)
                toast.error("Login Failed")
            }
        )
    }

    return (
        <div className="w-full h-screen bg-[url(./loginbg.jpg)] bg-cover bg-center flex justify-center items-center relative">
            <div className="absolute inset-0 bg-[#0B0B0C]/70" />
            <div className="w-[90%] max-w-[420px] backdrop-blur-md bg-[#0B0B0C]/60 border border-neutral-800 shadow-2xl rounded-[24px] relative gap-5 text-white flex flex-col items-center justify-center px-8 py-10">
                <h1 className="flex items-baseline gap-1.5 mb-2">
                    <span className="font-serif text-3xl font-bold text-white tracking-tight">
                        FOOD
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.3em] text-neutral-400">
                        STORE
                    </span>
                </h1>
                <p className="text-neutral-400 text-sm -mt-2 mb-2">Sign in to your account</p>

                <div className="w-full flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-neutral-300">Email</span>
                    <input
                        onChange={
                            (e) => {
                                setEmail(e.target.value)
                            }
                        }
                        type="text" className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition" />
                </div>
                <div className="w-full flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-neutral-300">Password</span>

                    <input onChange={
                        (e) => {
                            setPassword(e.target.value)
                        }
                    } type="password" className="w-full h-[44px] px-3 bg-white/5 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-[#E1743C] transition" />

                </div>
                <button onClick={login} className="w-full h-[46px] bg-[#E1743C] rounded-xl text-white font-semibold text-base mt-3 hover:bg-[#C9622E] transition-all duration-300 shadow-lg shadow-[#E1743C]/20">
                    Login
                </button>
                <button onClick={googleLogin} className="w-full h-[46px] bg-transparent border border-neutral-700 rounded-xl text-white font-semibold text-base hover:border-[#E1743C] hover:text-[#E1743C] transition-all duration-300">
                    Google Login
                </button>
                <p className="text-neutral-400 text-sm text-center">Don't have an account? <Link to="/register" className="text-[#E1743C] hover:text-[#C9622E] transition">Sign up</Link> from here</p>
                <p className="text-neutral-400 text-sm text-center">Forget Password? <Link to="/forget" className="text-[#E1743C] hover:text-[#C9622E] transition">reset password</Link> from here</p>

            </div>
        </div>
    );
}