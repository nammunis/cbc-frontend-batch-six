import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/loader";

export default function UsersAdminPage() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        role: "user",
    });

    const navigate = useNavigate();

    const getHeaders = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return null;
        }
        return { Authorization: `Bearer ${token}` };
    };

    const requestWithFallback = async (candidates) => {
        const headers = getHeaders();
        if (!headers) throw new Error("No token");

        let lastError = null;

        for (const candidate of candidates) {
            try {
                const response = await axios.request({
                    method: candidate.method,
                    url: candidate.url,
                    data: candidate.data,
                    params: candidate.params,
                    headers,
                    timeout: 10000,
                });

                if (response?.status >= 200 && response?.status < 300) {
                    return response;
                }
            } catch (error) {
                lastError = error;
            }
        }
        throw lastError;
    };

    const loadUsers = async () => {
        const headers = getHeaders();
        if (!headers) return;

        try {
            const res = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/user/all-users`,
                { headers }
            );
            const payload = res.data ?? {};
            const userList = Array.isArray(payload)
                ? payload
                : payload.users ?? payload.data ?? payload.result ?? [];
            setUsers(userList);
        } catch (error) {
            console.error("Error fetching users:", error);
            toast.error("Failed to fetch users");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return users.filter((user) => {
            const values = [
                user.firstName,
                user.lastName,
                user.email,
                user.phone,
                user.role,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return values.includes(term);
        });
    }, [searchTerm, users]);

    const handleBlockUser = async (userId, isBlocked) => {
        try {
            await requestWithFallback([
                {
                    method: "patch",
                    url: `${import.meta.env.VITE_BACKEND_URL}/user/update-user-status`,
                    data: { userId, isBlocked: !isBlocked },
                },
            ]);

            setUsers((prev) =>
                prev.map((user) =>
                    user._id === userId ? { ...user, isBlocked: !isBlocked } : user
                )
            );

            toast.success(`User ${isBlocked ? "unblocked" : "blocked"} successfully`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update user status");
        }
    };

    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm("Are you sure you want to delete this user?");
        if (!confirmed) return;

        try {
            await requestWithFallback([
                {
                    method: "delete",
                    url: `${import.meta.env.VITE_BACKEND_URL}/user/delete-user/${userId}`,
                },
            ]);

            setUsers((prev) => prev.filter((user) => user._id !== userId));
            toast.success("User deleted successfully");
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete user");
        }
    };

    const handleUpdateRole = async (userId, newRole) => {
        try {
            await requestWithFallback([
                {
                    method: "put",
                    url: `${import.meta.env.VITE_BACKEND_URL}/user/update-role`,
                    data: { userId, role: newRole },
                },
            ]);

            setUsers((prev) =>
                prev.map((user) =>
                    user._id === userId ? { ...user, role: newRole } : user
                )
            );

            toast.success(`Role updated to ${newRole}`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update role");
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setEditForm({
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            phone: user.phone || "",
            role: user.role || "user",
        });
    };

    const closeEditModal = () => {
        setEditingUser(null);
        setEditForm({ firstName: "", lastName: "", email: "", phone: "", role: "user" });
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        if (!editingUser) return;

        try {
            await requestWithFallback([
                {
                    method: "put",
                    url: `${import.meta.env.VITE_BACKEND_URL}/user/update-user`,
                    data: { ...editForm, userId: editingUser._id },
                },
            ]);

            setUsers((prev) =>
                prev.map((user) =>
                    user._id === editingUser._id ? { ...user, ...editForm } : user
                )
            );

            toast.success("User profile updated");
            closeEditModal();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update user");
        }
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case "admin":
                return "bg-rose-50 text-rose-700 border-rose-200";
            case "manager":
                return "bg-indigo-50 text-indigo-700 border-indigo-200";
            default:
                return "bg-slate-100 text-slate-600 border-slate-200";
        }
    };

    return (
        <div className="w-full min-h-screen bg-slate-50/50 p-6 space-y-6">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        User Directory
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage permissions, update profiles, and monitor user statuses.
                    </p>
                </div>
                <div className="relative w-full sm:w-80">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, email, phone..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all duration-200"
                    />
                </div>
            </div>

            {/* Main Content Area */}
            {isLoading ? (
                <div className="flex justify-center items-center h-64 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <Loader />
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-slate-100 shadow-sm text-center p-6">
                    <svg className="w-12 h-12 text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <p className="text-base font-medium text-slate-700">No users found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search filters</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="py-3.5 px-6">User Details</th>
                                    <th className="py-3.5 px-6">Contact Phone</th>
                                    <th className="py-3.5 px-6">Role</th>
                                    <th className="py-3.5 px-6">Verification</th>
                                    <th className="py-3.5 px-6">Status</th>
                                    <th className="py-3.5 px-6 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {filteredUsers.map((user, index) => {
                                    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Anonymous User";
                                    return (
                                        <tr key={user._id || index} className="hover:bg-slate-50/50 transition-colors duration-150">
                                            {/* User Avatar + Details */}
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-medium flex items-center justify-center text-xs shrink-0">
                                                        {fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-slate-900">{fullName}</div>
                                                        <div className="text-xs text-slate-500">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Phone */}
                                            <td className="py-4 px-6 text-slate-600 font-mono text-xs">
                                                {user.phone || "—"}
                                            </td>

                                            {/* Role */}
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadge(user.role)}`}>
                                                        {user.role}
                                                    </span>
                                                    {user.role !== "admin" && (
                                                        <select
                                                            onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                                                            value={user.role}
                                                            className="text-xs border border-slate-200 bg-white text-slate-600 rounded-lg px-2 py-1 cursor-pointer focus:ring-2 focus:ring-slate-900 focus:outline-none"
                                                            title="Change Role"
                                                        >
                                                            <option value="user">User</option>
                                                            <option value="manager">Manager</option>
                                                            <option value="admin">Admin</option>
                                                        </select>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Email Verification */}
                                            <td className="py-4 px-6">
                                                {user.isEmailVerified ? (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                        Verified
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/60">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                        Unverified
                                                    </span>
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${user.isBlocked
                                                        ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                                        : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${user.isBlocked ? "bg-rose-500" : "bg-emerald-500"}`}></span>
                                                    {user.isBlocked ? "Blocked" : "Active"}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="py-4 px-6 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button
                                                        onClick={() => handleBlockUser(user._id, user.isBlocked)}
                                                        title={user.isBlocked ? "Unblock User" : "Block User"}
                                                        className={`p-2 rounded-lg text-xs font-medium transition-colors ${user.isBlocked
                                                                ? "text-emerald-600 hover:bg-emerald-50"
                                                                : "text-amber-600 hover:bg-amber-50"
                                                            }`}
                                                    >
                                                        {user.isBlocked ? (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        title="Edit Details"
                                                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(user._id)}
                                                        title="Delete User"
                                                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal Dialog */}
            {editingUser && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="text-lg font-semibold text-slate-900">Edit User Profile</h3>
                            <button onClick={closeEditModal} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleEditUser} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-slate-600 mb-1 block">First Name</label>
                                    <input
                                        type="text"
                                        placeholder="First name"
                                        value={editForm.firstName}
                                        onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-slate-600 mb-1 block">Last Name</label>
                                    <input
                                        type="text"
                                        placeholder="Last name"
                                        value={editForm.lastName}
                                        onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-medium text-slate-600 mb-1 block">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={editForm.email}
                                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-medium text-slate-600 mb-1 block">Phone Number</label>
                                <input
                                    type="text"
                                    placeholder="Phone"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-medium text-slate-600 mb-1 block">Assigned Role</label>
                                <select
                                    value={editForm.role}
                                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
                                >
                                    <option value="user">User</option>
                                    <option value="manager">Manager</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-sm"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Role Definitions Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="bg-white border border-slate-200/70 p-4 rounded-xl flex items-start gap-3 shadow-xs">
                    <div className="p-2.5 rounded-lg bg-slate-100 text-slate-600 shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-slate-900">User Role</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Can browse products and place customer orders.</p>
                    </div>
                </div>

                <div className="bg-white border border-slate-200/70 p-4 rounded-xl flex items-start gap-3 shadow-xs">
                    <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 1321 13.255A2.36 2.36 0 0019 11.523M16.5 21V15.75c0-.621-.504-1.125-1.125-1.125H8.625c-.621 0-1.125.504-1.125 1.125V21" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-slate-900">Manager Role</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Can manage inventory, view orders, and edit products.</p>
                    </div>
                </div>

                <div className="bg-white border border-slate-200/70 p-4 rounded-xl flex items-start gap-3 shadow-xs">
                    <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-slate-900">Admin Role</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Full operational access including user role assignments.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}