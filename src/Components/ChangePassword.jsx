import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  //   handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);

    try {
      const user = supabase.auth.getUser();

      if (!user) {
        toast.error("No user logged in. Please login");
        console.log("No user logged in.");
        setIsLoading(false);
        return;
      }

      const { data: currentUser } = await supabase.auth.getUser();

      const email = currentUser?.user?.email;

      // Check old password
      const { error: signinError } = await supabase.auth.signInWithPassword({
        email: email,
        password: oldPassword,
      });

      if(oldPassword === ""){
        setError("Old password is required! ", signinError.message);
        console.log("Old password is required!", signinError);
        setIsLoading(false);
        return;
      }

      if (signinError) {
        setError("Old password is incorrect! ", signinError.message);
        console.log("Old password is incorrect!", signinError);
        setIsLoading(false);
        return;
      }

      if(newPassword === "" || confirmPassword === ""){
        setError("New or old passwords are required! ");
        console.log("New or old passwords are required! ", signinError);
        setIsLoading(false);
        return;
      }

      if (confirmPassword !== newPassword) {
        setError("passwords do not match");
        console.log("passwords do not match");
        return;
      }

      // update password
      const { error: updatedError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updatedError) {
        setError(updatedError.message);
        console.log("Error changing password:", updatedError.message);
        setIsLoading(false);
        return;
      }

      navigate("/signin");

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
    } catch (error) {
      console.log("Error password change");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 w-full h-screen">
      <form onSubmit={handleSubmit}>
        <div className="max-w-md bg-white shadow-lg rounded-lg mx-auto p-6 flex flex-col space-y-6">
          
          <h2 className="text-lg font-bold text-gray-600 p-4 text-center">
            Change Password
          </h2>

          {error && (
            <div className="w-full flex justify-center">
              <span className="text-sm text-red-500 text-center">{error}</span>
            </div>
          )}

          {/* Old Password */}
          <div className="flex flex-col space-y-1">
            {/* <label htmlFor="old_passowrd" className="text-gray-600">old password</label> */}
            <input
              type="text"
              id="old_password"
              placeholder="Enter old password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="placeholder-gray-400 border border-gray-200 py-2 px-4 rounded-lg"
            />
          </div>

          {/* New Password */}
          <div className="flex flex-col space-y-1">
            {/* <label htmlFor="new_passowrd">New Password</label> */}
            <input
              type="text"
              id="new_password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="placeholder-gray-400 border border-gray-200 py-2 px-4 rounded-lg"
            />
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col space-y-1">
            {/* <label htmlFor="confirm_passowrd">Confirm Password</label> */}
            <input
              type="text"
              id="confirm_password"
              placeholder="Enter confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="placeholder-gray-400 border border-gray-200 py-2 px-4 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className={`py-1.5 px-4 ${
              isLoading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-500 cursor-pointer"
            }  rounded-lg text-white font-bold text-base `}
          >
            {isLoading ? "changing..." : "Change Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
