import React, { useEffect, useState } from "react";
import { IoIosAdd } from "react-icons/io";
import { supabase } from "../lib/supabase";

const UsersPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("cashier");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getUsersFromSupabase();
  }, []);

  const getUsersFromSupabase = async () => {
    const { data: dataUsers, error } = await supabase.from("users").select("*");

    if (error) throw new Error("Error fetching Users", error);

    try {
      setLoading(true);
      setUsers(dataUsers);
    } catch (error) {
      console.log("error fetching users: ", error);
    }

    setLoading(false);

    return dataUsers;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // Get admin token
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setMessage("⚠️ You must be logged in as admin.");
        setLoading(false);
        return;
      }

      // Call your Supabase Edge Function
      const response = await fetch(
        "https://mguuvloeucxqmhacycuw.supabase.co/functions/v1/admin-create-user",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            email,
            password,
            role,
            full_name: fullName,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok)
        throw new Error(result.error || "Failed to create user");

      setMessage("✅ User created successfully!");
      setEmail("");
      setPassword("");
      setFullName("");
      setShowModal(false);
    } catch (error) {
      setMessage(`❌ ${error.message}`);
      console.log("Error creating user", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-700">User Management</h2>
        <button
          onClick={() => setShowModal(true)}
          className=" px-2 text-sm flex items-center bg-orange-600 text-white sm:px-4 py-2 rounded-lg"
        >
          <IoIosAdd className="text-2xl mr-1" />
          Create User
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Create New User</h3>
            <form onSubmit={handleCreateUser}>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="border p-2 w-full rounded-md"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border p-2 w-full rounded-md"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border p-2 w-full rounded-md"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="border p-2 w-full rounded-md"
                >
                  <option value="cashier">Cashier</option>
                  <option value="storekeeper">Store Keeper</option>
                  <option value="admin">Admin</option>
                </select>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg"
                >
                  {loading ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>

            <button
              onClick={() => setShowModal(false)}
              className="mt-4 text-sm text-gray-500 underline"
            >
              Cancel
            </button>

            {message && (
              <p className="mt-3 text-center text-sm text-gray-700">
                {message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* display users */}
      {users.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  role
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  created at
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users
                .filter((user) => user.role !== "admin")
                .map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                        {user.fullname}
                      </div>
                    </td>

                    <td>{user.role}</td>
                    <td>
                      {new Date(user.created_at)
                        .toLocaleDateString("en-US", {
                          year: "2-digit",
                          month: "short",
                          day: "2-digit",
                        })
                        .replace(",", "")}
                    </td>
                    <td></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
