import { useState } from "react";
import { getUserProfile, signIn } from "../lib/auth";
import { Link, useNavigate } from "react-router";


const SignInPage = () => {

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate()
  // const {profile} = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);

    try {

      const data = await signIn(email, password);
      const user = data?.user
      
      if(!user) throw new error("No user is found after signing in.")

      const profile = await getUserProfile(user.id)
      console.log("Loaded Profile", profile)
      
      if(profile.role === 'admin'){
        navigate('/admindashboard')
        return
      }else if (profile.role === 'storekeeper'){
        navigate('/storekeeper')
        return
      }else if (profile.role === 'cashier') {
        navigate('/cashierdashboard')
        return
      }

    } catch (error) {
      setError(error);
      console.log("Error signing in:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-center text-gray-700 font-semibold text-3xl">Welcome, Back</h2>
      <h2 className="text-center text-gray-600 font-semibold text-2xl p-4">Dermi Invetory Management System</h2>
      <div className="w-md shadow-sm p-6 mx-auto mt-12 rounded-lg">
        <h2 className="text-center text-gray-600 font-bold text-xl p-4">Sign In</h2>
        {error && (
          <div className="p-4 flex justify-center">
            <h2 className="text-red-500 text-base">{error.message}</h2>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2 ">
            {/* Email */}
            <div>
              <label className="block text-base text-gray-600 py-2">
                email
              </label>
              <input
                className="w-full border border-gray-200 py-2 px-4 rounded-lg"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-base text-gray-600 py-2">
                password
              </label>
              <input
                className="w-full border border-gray-200 py-2 px-4 rounded-lg text-gray-600"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Role */}
            {/* <div>
              <label className="block text-base text-gray-600 py-2">role</label>
              <input
                className="w-full border border-gray-200 py-2 px-4 rounded-lg"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div> */}

            <button className="bg-orange-600 text-white p-2 mb-4 mt-6 cursor-pointer rounded-lg">
              Sign In
            </button>

            
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignInPage;
