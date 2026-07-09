import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function SettingsAdminPage() {
    const navigate = useNavigate();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [adminName, setAdminName] = useState("");
    const [adminEmail, setAdminEmail] = useState("");
    const [adminPassword, setAdminPassword] = useState("");
    const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getAuthHeaders = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return null;
        }
        return {
            Authorization: `Bearer ${token}`
        };
    };

    const tryRequest = async (urls, payload, headers) => {
        let lastError = null;

        for (const url of urls) {
            try {
                const response = await axios.post(url, payload, { headers });
                if (response?.status >= 200 && response?.status < 300) {
                    return response;
                }
            } catch (err) {
                lastError = err;
            }
        }

        throw lastError;
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill all password fields");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        const headers = getAuthHeaders();
        if (!headers) return;

        setIsSubmitting(true);

        try {
            const payload = {
                currentPassword,
                current_password: currentPassword,
                newPassword,
                new_password: newPassword,
                password: newPassword
            };

            await tryRequest(
                [
                    `${import.meta.env.VITE_BACKEND_URL}/user/change-password`,
                    `${import.meta.env.VITE_BACKEND_URL}/api/users/change-password`,
                    `${import.meta.env.VITE_BACKEND_URL}/api/users/changePassword`,
                    `${import.meta.env.VITE_BACKEND_URL}/user/changePassword`
                ],
                payload,
                headers
            );

            toast.success("Password updated successfully");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            console.error(err);
            toast.error("Failed to change password");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();

        if (!adminName || !adminEmail || !adminPassword || !adminConfirmPassword) {
            toast.error("Please fill all admin fields");
            return;
        }

        if (adminPassword !== adminConfirmPassword) {
            toast.error("Admin passwords do not match");
            return;
        }

        const headers = getAuthHeaders();
        if (!headers) return;

        const [firstName, ...rest] = adminName.trim().split(" ");
        const lastName = rest.join(" ") || "Admin";

        setIsSubmitting(true);

        try {
            const payload = {
                firstName,
                lastName,
                email: adminEmail.trim().toLowerCase(),
                password: adminPassword,
                role: "admin",
                isAdmin: true
            };

            await tryRequest(
                [
                    `${import.meta.env.VITE_BACKEND_URL}/user/register`,
                    `${import.meta.env.VITE_BACKEND_URL}/user/add-admin`,
                    `${import.meta.env.VITE_BACKEND_URL}/api/users/register`,
                    `${import.meta.env.VITE_BACKEND_URL}/api/users/add-admin`
                ],
                payload,
                headers
            );

            toast.success("New admin created successfully");
            setAdminName("");
            setAdminEmail("");
            setAdminPassword("");
            setAdminConfirmPassword("");
        } catch (err) {
            console.error(err);
            toast.error("Failed to create admin account");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full min-h-screen overflow-y-auto p-6 bg-slate-50/50 space-y-6">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header Banner */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Settings</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage your security credentials and invite administrator accounts.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Password Change Card */}
                    <form
                        onSubmit={handlePasswordChange}
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5 flex flex-col justify-between"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
                                    <p className="text-xs text-slate-500">Update your account login credentials</p>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600 block">Current Password</label>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600 block">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600 block">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full mt-4 py-2.5 px-4 bg-slate-900 text-white font-medium text-sm rounded-xl hover:bg-slate-800 focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:opacity-60 transition-all duration-150 flex justify-center items-center gap-2"
                        >
                            {isSubmitting ? "Updating..." : "Update Password"}
                        </button>
                    </form>

                    {/* Create Admin Card */}
                    <form
                        onSubmit={handleCreateAdmin}
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5 flex flex-col justify-between"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900">Add New Admin</h2>
                                    <p className="text-xs text-slate-500">Grant administrator privileges to a new user</p>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600 block">Full Name</label>
                                <input
                                    type="text"
                                    value={adminName}
                                    onChange={(e) => setAdminName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600 block">Email Address</label>
                                <input
                                    type="email"
                                    value={adminEmail}
                                    onChange={(e) => setAdminEmail(e.target.value)}
                                    placeholder="admin@example.com"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-600 block">Password</label>
                                    <input
                                        type="password"
                                        value={adminPassword}
                                        onChange={(e) => setAdminPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-600 block">Confirm Password</label>
                                    <input
                                        type="password"
                                        value={adminConfirmPassword}
                                        onChange={(e) => setAdminConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full mt-4 py-2.5 px-4 bg-emerald-600 text-white font-medium text-sm rounded-xl hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-60 transition-all duration-150 flex justify-center items-center gap-2"
                        >
                            {isSubmitting ? "Creating..." : "Create Admin Account"}
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}