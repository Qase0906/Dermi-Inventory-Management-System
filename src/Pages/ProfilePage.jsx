import React, { useEffect, useState } from "react";
import { FiCamera, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../AuthContext/AuthContex";
import { getUserProfile } from "../lib/auth";
import { supabase } from "../lib/supabase";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");

  const { profile, user } = useAuth();

   useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  // get user profile
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const { fullname, avatar_url } = await getUserProfile(user.id);
      if (fullname) {
        setFullname(fullname);
        setAvatarUrl(avatar_url);
      }
      return;
    } catch (error) {
      console.error("user fetching error: ", error);
    } finally {
      setLoading(false);
    }
  };

  // handling file selection
  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ops! file size is large");
        return;
      }

      setAvatar(file);

      const previewURL = URL.createObjectURL(file);
      setAvatarUrl(previewURL);
    }
  };

  // Handling file upload
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let updates = { fullname };

      if (avatar) {
        const fileExt = avatar.name.split(".").pop();
        const fileName = `${user.id}-${Math.random()
          .toString(36)
          .substring(2)}`;
        const filePath = `avatars/${fileName}.${fileExt}`;

        // Upload file to supabase storage
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, avatar);

        if (uploadError) throw uploadError;

        // get public URL from supabase storage
        const { error, data } = supabase.storage
          .from("avatars")
          .getPublicUrl(filePath);

        updates = {
          ...updates,
          avatar_url: data.publicUrl
        }
        setAvatarUrl(data.publicUrl)
      }

      // Updates to be applied
      const {data, error} = await supabase.from('users')
          .update(updates)
          .eq('id', user.id)
          .select('fullname, avatar_url')
          .single()

          if(error) throw error

          if(data){
            setAvatarUrl(data.avatar_url)
            setFullname(data.fullname)
          }

          toast.success("Successfull Updated")


    } catch (error) {
      console.error("failed to upload file. ", error);
    } finally {
      setLoading(false);
    }
  };

  

  return (
    <div>
      <div className="max-w-3xl mt-6 mx-auto shadow bg-white rounded-lg">
        {/* Header */}
        <div className="w-full p-4 mt bg-linear-to-r from-blue-500 to-indigo-500 rounded-lg">
          <div className="flex flex-col items-center">
            <div className="relative">
              {/* image */}
              <div className="mx-auto w-40 h-40 rounded-full bg-white border-4 border-white shadow">
                <img
                  src={
                    avatarUrl ||
                    "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg"
                  }
                  alt="profile"
                  className=" w-full h-full rounded-full object-cover"
                />
              </div>

              <label
                htmlFor="avatar_upload"
                className="absolute bottom-2 right-2 bg-white rounded-full shadow p-2 cursor-pointer"
              >
                <FiCamera />
              </label>

              <input
                type="file"
                id="avatar_upload"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <h2 className="text-white mt-4 text-lg font-bold">
              {profile?.fullname}
            </h2>
          </div>
        </div>

        {/* Profile form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-6">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Fullname
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left o pl-3 flex items-center pointer-events-none">
                  <FiUser className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="pl-10 block w-full pr-3 py-1 border border-gray-300 rounded-md 
                             focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left o pl-3 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={user?.email || ""}
                  className="pl-10 block w-full pr-3 py-1.5 border border-gray-300 rounded-md"
                  disabled
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 cursor-pointer"
              // onClick={()=> setLoading(true)}
            >
              {loading ? "saving..." : "save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
