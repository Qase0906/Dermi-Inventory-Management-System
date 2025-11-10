import React, { useState } from "react";
import { CiMenuBurger } from "react-icons/ci";
import { FaProductHunt, FaRegUser } from "react-icons/fa";
import { FiUser } from "react-icons/fi";
import { MdClose, MdDashboard, MdPointOfSale } from "react-icons/md";
import { Link, Outlet } from "react-router";
import { useAuth } from "../AuthContext/AuthContex";
import { AiOutlineStock } from "react-icons/ai";
import { TbReport } from "react-icons/tb";
import { LuChevronRight, LuChevronUp } from "react-icons/lu";

const DashboadLayout = () => {
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropDownOpen, setIsDropDownOpen] = useState(false);

  const { profile, logout, isLoggedIn } = useAuth();

  const avatar =
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHByb2ZpbGUlMjBwaWN0dXJlfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600";

  return (
    <div className="h-screen shadow flex bg-gray-50">
      {/* side section */}
      <aside className="hidden fixed top-0 left-0 h-screen max-w-60 w-full bg-[#1E293B]  sm:flex flex-col justify-between py-4 ">
        <div>
          <div className="w-full border-b border-gray-500 pb-4">
            <div className="px-4 ">
              <h2 className="text-xl font-bold text-gray-300">
                Dermi Inventory
              </h2>
            </div>
          </div>

          {profile?.role === "admin" && (
            <nav className="text-white flex flex-col space-y-6 p-4 mt-4">
              <Link
                to="/admindashboard"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <MdDashboard className="text-lg font-bold" />
                Dashboard
              </Link>

              <Link
                to="/admindashboard/products"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <FaProductHunt className="text-lg font-bold" />
                products
              </Link>

              <Link
                to="/admindashboard/sales"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <MdPointOfSale className="text-lg font-bold" />
                Sales
              </Link>

              <Link
                to="/admindashboard/stockmanagement"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <AiOutlineStock className="text-lg font-bold" />
                Stock Management
              </Link>

              <Link
                to="/admindashboard/report"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <TbReport className="text-lg font-bold" />
                Report
              </Link>

              <Link
                to="/admindashboard/users"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <FiUser className="text-lg font-bold" />
                User Management
              </Link>
            </nav>
          )}
          {profile?.role === "cashier" && (
            <nav className="text-white flex flex-col space-y-6 p-4 mt-4">
              <Link
                to="/cashierdashboard"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <MdDashboard className="text-lg font-bold" />
                Dashboard
              </Link>

              <Link
                to="/cashierdashboard/sales"
                className="flex gap-2 items-center text-base text-gray-300"
              >
                <MdPointOfSale className="text-lg font-bold" />
                Record Sales
              </Link>
            </nav>
          )}
        </div>

        {/* profile and logout */}
        <div className=" py-2">
          <div
            className="p-2 flex items-center justify-between space-x-2 relative bg-gray-700 cursor-pointer"
            onClick={() => setIsDropDownOpen(!isDropDownOpen)}
          >
            <div className="flex items-center space-x-4">
              <button className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center cursor-pointer">
                {isLoggedIn ? (
                  <FaRegUser className="text-2xl " />
                ) : (
                  <img
                    src={avatar}
                    alt="no profile pic"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
              </button>
              <h2 className="text-gray-300">{profile?.fullname}</h2>
            </div>

            {isDropDownOpen ? (
              <LuChevronUp className="text-xl text-gray-400 font-bold" />
            ) : (
              <LuChevronRight className="ml-6 text-xl text-gray-400 font-bold" />
            )}

            {isDropDownOpen && (
              <div className="p-4 bg-gray-200 absolute bottom-full left-0 w-full mb-2 flex flex-col gap-2">
                <Link to="changepassword" className="text-base text-gray-800 ">
                  Change Password
                </Link>
                <Link to="profilepage" className="text-base text-gray-800 py-2">
                  Profile
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Outlet main section */}
      <main className="w-full sm:pl-60 overflow-auto ">
        <div className=" w-full bg-white">
          <header
            className={` w-full  shadow-sm ${isMenuOpen ? "pt-4" : "py-4"}`}
          >
            <div className="flex justify-between items-center px-4">
              <div>
                <h2 className=" font-bold text-gray-600 text-xl px-4">
                  Welcome,{" "}
                  <span className="text-base font-normal text-blue-500">
                    {profile?.role}
                  </span>{" "}
                </h2>
              </div>
              <div className="px-4">
                <h2
                  className="cursor-pointer hidden sm:flex"
                  onClick={() => logout()}
                >
                  LogOut
                </h2>
              </div>

              {/* Hamburger menu */}
              <div
                className="sm:hidden flex space-x-3 px-4"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <MdClose className="text-xl font-bold cursor-pointer" />
                ) : (
                  <CiMenuBurger className="text-xl font-bold cursor-pointer" />
                )}
              </div>
            </div>

            {/*  mobile menu */}
            {isMenuOpen && (
              <aside className="w-full bg-[#1E293B]  flex flex-col justify-between pt-4 mt-4 sm:hidden ">
                <div>
                  <div className="w-full border-b border-gray-500 pb-4">
                    <div className="px-4 ">
                      <h2 className="text-xl font-bold text-orange-400 text-center">
                        Dermi Inventory
                      </h2>
                    </div>
                  </div>

                  <nav className="text-white flex flex-col space-y-6 p-4 mt-4">
                    <Link
                      to="/admindashboard"
                      className="flex gap-2 items-center text-base text-gray-300"
                    >
                      <MdDashboard className="text-lg font-bold" />
                      Dashboard
                    </Link>

                    <Link
                      to="/admindashboard/products"
                      className="flex gap-2 items-center text-base text-gray-300"
                    >
                      <FaProductHunt className="text-lg font-bold" />
                      products
                    </Link>

                    <Link
                      to="/admindashboard/sales"
                      className="flex gap-2 items-center text-base text-gray-300"
                    >
                      <MdPointOfSale className="text-lg font-bold" />
                      Sales
                    </Link>

                    <Link
                      to="/admindashboard/stockmanagement"
                      className="flex gap-2 items-center text-base text-gray-300"
                    >
                      <AiOutlineStock className="text-lg font-bold" />
                      Stock Management
                    </Link>

                    <Link
                      to="/admindashboard/users"
                      className="flex gap-2 items-center text-base text-gray-300"
                    >
                      <FiUser className="text-lg font-bold" />
                      User Management
                    </Link>
                  </nav>
                </div>

                {/* profile and logout */}
                <div className=" py-2">
                  <div
                    className="p-2 flex items-center justify-between space-x-2 relative bg-gray-700 cursor-pointer"
                    onClick={() => setIsDropDownOpen(!isDropDownOpen)}
                  >
                    <div className="flex items-center space-x-4">
                      <button className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center cursor-pointer">
                        {isLoggedIn ? (
                          <FaRegUser className="text-2xl " />
                        ) : (
                          <img
                            src={avatar}
                            alt="no profile pic"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        )}
                      </button>
                      <h2 className="text-gray-300">{profile?.fullname}</h2>
                    </div>

                    {isDropDownOpen ? (
                      <LuChevronUp className="text-xl text-gray-400 font-bold" />
                    ) : (
                      <LuChevronRight className="ml-6 text-xl text-gray-400 font-bold" />
                    )}

                    {isDropDownOpen && (
                      <div className="p-4 bg-gray-200 absolute bottom-full left-0 w-full mb-2 flex flex-col gap-2">
                        <Link
                          to="changepassword"
                          className="text-base text-gray-800 "
                        >
                          Change Password
                        </Link>
                        <Link
                          to="profilepage"
                          className="text-base text-gray-800 py-2"
                        >
                          Profile
                        </Link>
                        <div className="">
                          <h2
                            className="cursor-pointer"
                            onClick={() => logout()}
                          >
                            Logout
                          </h2>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            )}
          </header>
        </div>

        <Outlet />
      </main>
    </div>
  );
};

export default DashboadLayout;
