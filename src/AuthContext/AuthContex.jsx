import { createContext, useContext, useEffect, useState } from "react";
import { getUserProfile, onAuthChange, signOut } from "../lib/auth";
import { useNavigate } from "react-router";

const AuthContext = createContext(null);


export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate()

  useEffect(() => {
    const cleanUp = onAuthChange(async (user) => {
      setUser(user);

      if (user) {
        try {
          const userProfile = await getUserProfile(user.id);
          setProfile(userProfile);          
        } catch (error) {
          console.error("No user Profile is found:", error);
        }
      } else {
        setProfile(null);
      }

      setIsLoading(false);
    });

    return cleanUp;
  }, []);

  const logout = async() => {
    try {
        await signOut()
        navigate('/signin')
    } catch (error) {
        console.log("error signing out: ", error)
    }
  }

  const value = {
    user,
    profile,
    isLoading,
    isLoggedIn: !!user,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// use context anywhere using this custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    console.log("this context is only used inside authProvider");
    return;
  }

  return context;
};
