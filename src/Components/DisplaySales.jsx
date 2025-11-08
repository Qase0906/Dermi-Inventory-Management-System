import React, { useEffect, useState } from "react";
import { fetchSales } from "../lib/sales";
import { FiFilter } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../AuthContext/AuthContex";

export const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const DisplaySales = () => {
  const query = useQuery();
  const searchItem = query.get("q") || "";

  const navigate = useNavigate();
  const { profile, user } = useAuth();

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(searchItem);
  const [selectedCategory, setSelectedCategory] = useState("");
  // const [options, setOptions] = useState([]);

  useEffect(() => {
    externalFunctions();
  }, []);

  useEffect(() => {
    if (search) {
      navigate(`?q=${search}`);
    } else {
      navigate("");
    }
  }, [search, navigate]);

  // Fetch sales
  const externalFunctions = async () => {
    try {
      setLoading(true);
      const data = await fetchSales();
      setSales(data);
    } catch (error) {
      console.error("error fetching sales : ", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full b-12 h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const filteredSales = sales.filter((sale) => {
    const matchName = sale.products.name
      .toLowerCase()
      .includes(searchItem.toLowerCase());

    const matchUser =
      !selectedCategory || sale.users.fullname === selectedCategory;

    return matchName && matchUser;
  });

  const options = [...new Set(sales.map((sale) => sale.users.fullname))];

  
  return (
    <div>
      <div className="py-2 px-6  mt-6 mb-6 ">
        {profile?.role === "admin" && (
          <div className="p-2 mb-12 flex justify-between items-center">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-600">Sales</h2>
            {/* Filter */}
            <div className="flex space-x-2 bg-white shadow px-4 py-2.75 rounded-lg">
              <span className="text-lg text-gray-600 font-medium flex gap-2 items-center">
                <FiFilter className="text-gray-600" />
              </span>

              {/* DropDown */}
              <select
                className=""
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value=""> Filter_by_seller</option>
                {options?.map((option) => (
                  <option value={option}>{option}</option>
                ))}
              </select>
            </div>
            
          </div>
        )}

        {/* Search */}
        <div className="w-full">
          <input
            type="search"
            value={search}
            placeholder="search"
            className="w-full rounded-full border border-gray-400 placeholder-gray-400 px-4 py-1.5 focus:outline-1 focus:outline-blue-500"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Display product from supabase */}
      <div className="mt-6">
        {filteredSales?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full overflow-x-auto divide-y divide-gray-200 ">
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
                    className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                  >
                    Product_Id
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                  >
                    Quantity
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                  >
                    Total_Amount
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                  >
                    Sold_by
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                  >
                    Created_at
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSales
                  .filter((product) =>
                    profile.role === "admin"
                      ? product
                      : product.sold_by === user.id
                  )
                  .map((product, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.products.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.product_id}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.quantity_sold}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.total_amount}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.users.fullname}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {product.created_at}
                        </div>
                      </td>

                      {/* <td className="flex space-x-4 items-center  py-4 whitespace-nowrap">
                        <FiEye
                          className="text-indigo-500 cursor-pointer"
                          onClick={() => handleDelete(product.id)}
                        />
                        <TiEdit
                          className="text-green-700 cursor-pointer"
                          onClick={() => handleEdit(product)}
                        />
                        <MdDelete
                          className="text-rose-500 cursor-pointer"
                          onClick={() => handleDelete(product.id)}
                        />
                      </td> */}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className=" w-full flex justify-center items-center">
            <h2 className="text-center text-gray-500 mt-6 p-6">
              No sales found!
            </h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default DisplaySales;
