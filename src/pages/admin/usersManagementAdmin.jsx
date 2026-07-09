import axios from "axios";
import { useEffect, useState } from "react";
import Loader from "../../components/loader";
import toast from "react-hot-toast";
import { FaEdit, FaLock, FaUnlock, FaTrash } from "react-icons/fa";

export default function UsersManagementAdmin() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [newRole, setNewRole] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = () => {
        setLoading(true);
        axios
            .get(import.meta.env.VITE_BACKEND_URL + "/api/users/all-users", {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => {
                setUsers(res.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching users:", err);
                toast.error("Failed to load users");
                setLoading(false);
            });
    };

    const handleUpdateRole = (userId, userEmail) => {
        if (!newRole) {
            toast.error("Please select a role");
            return;
        }

        axios
            .put(
                import.meta.env.VITE_BACKEND_URL + "/api/users/update-role",
                { userId, role: newRole },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            .then((res) => {
                toast.success(`User role updated to ${newRole}`);
                setEditingUser(null);
                setNewRole("");
                fetchUsers();
            })
            .catch((err) => {
                console.error("Error updating role:", err);
                toast.error(err.response?.data?.message || "Failed to update role");
            });
    };

    const handleToggleBlock = (userId, isCurrentlyBlocked) => {
        axios
            .patch(
                import.meta.env.VITE_BACKEND_URL + "/api/users/toggle-block",
                { userId },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            .then((res) => {
                toast.success(
                    `User ${isCurrentlyBlocked ? "unblocked" : "blocked"} successfully`
                );
                fetchUsers();
            })
            .catch((err) => {
                console.error("Error toggling block:", err);
                toast.error("Failed to update user status");
            });
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case "admin":
                return "bg-red-500 text-white";
            case "manager":
                return "bg-blue-500 text-white";
            case "user":
                return "bg-gray-500 text-white";
            default:
                return "bg-gray-400 text-white";
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="w-full min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold text-accent mb-2">User Management</h1>
                <p className="text-gray-600 mb-8">
                    Manage user roles, permissions, and account status
                </p>

                {users.length > 0 ? (
                    <div className="overflow-x-auto bg-white rounded-lg shadow">
                        <table className="w-full">
                            <thead className="bg-gray-100 border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                        Email
                                    </th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                        Phone
                                    </th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                        Role
                                    </th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr
                                        key={user._id}
                                        className="border-b hover:bg-gray-50 transition"
                                    >
                                        <td className="px-4 py-3 text-sm text-gray-800">
                                            {user.firstName} {user.lastName}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-800">
                                            {user.email}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {user.phone || "N/A"}
                                        </td>
                                        <td className="px-4 py-3">
                                            {editingUser === user._id ? (
                                                <div className="flex gap-2">
                                                    <select
                                                        value={newRole || user.role}
                                                        onChange={(e) => setNewRole(e.target.value)}
                                                        className="px-3 py-1 border border-gray-300 rounded text-sm"
                                                    >
                                                        <option value="user">User</option>
                                                        <option value="manager">Manager</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                    <button
                                                        onClick={() =>
                                                            handleUpdateRole(user._id, user.email)
                                                        }
                                                        className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingUser(null)}
                                                        className="px-3 py-1 bg-gray-400 text-white rounded text-sm hover:bg-gray-500"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-3 py-1 rounded text-xs font-semibold ${getRoleBadgeColor(
                                                            user.role
                                                        )}`}
                                                    >
                                                        {user.role.toUpperCase()}
                                                    </span>
                                                    <button
                                                        onClick={() => {
                                                            setEditingUser(user._id);
                                                            setNewRole(user.role);
                                                        }}
                                                        className="text-blue-500 hover:text-blue-700"
                                                        title="Edit role"
                                                    >
                                                        <FaEdit size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            <span
                                                className={`px-3 py-1 rounded text-xs font-semibold ${user.isBlocked
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-green-100 text-green-700"
                                                    }`}
                                            >
                                                {user.isBlocked ? "BLOCKED" : "ACTIVE"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex justify-center gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleToggleBlock(
                                                            user._id,
                                                            user.isBlocked
                                                        )
                                                    }
                                                    className={`px-3 py-2 rounded text-white text-sm transition ${user.isBlocked
                                                            ? "bg-green-500 hover:bg-green-600"
                                                            : "bg-orange-500 hover:bg-orange-600"
                                                        }`}
                                                    title={
                                                        user.isBlocked
                                                            ? "Unblock user"
                                                            : "Block user"
                                                    }
                                                >
                                                    {user.isBlocked ? (
                                                        <FaUnlock size={14} />
                                                    ) : (
                                                        <FaLock size={14} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-600">No users found</p>
                    </div>
                )}

                {/* Role Information */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                <span className="text-red-600 font-bold">👨‍💼</span>
                            </div>
                            <h3 className="text-lg font-bold text-accent">Admin</h3>
                        </div>
                        <p className="text-gray-600 text-sm">
                            Full access to all features, can manage users and roles
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <span className="text-blue-600 font-bold">📊</span>
                            </div>
                            <h3 className="text-lg font-bold text-accent">Manager</h3>
                        </div>
                        <p className="text-gray-600 text-sm">
                            Can manage products and orders, view detailed information
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <span className="text-gray-600 font-bold">👤</span>
                            </div>
                            <h3 className="text-lg font-bold text-accent">User</h3>
                        </div>
                        <p className="text-gray-600 text-sm">
                            Can browse products and place orders
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
