import { useEffect, useState } from "react";
import SalesChart from "../Components/SalesChart";
import { fetchTotalProducts } from "../lib/products";
import { supabase } from "../lib/supabase";
import { AiOutlineStock } from "react-icons/ai";
import {
  MdOutlineProductionQuantityLimits,
  MdPointOfSale,
} from "react-icons/md";
import { fetchSales } from "../lib/sales";
import { GoAlert } from "react-icons/go";
import { IoAlertSharp } from "react-icons/io5";

const AdminDashboard = () => {
  const [totalProducts, setTotalProducts] = useState([]);
  const [totalSales, setTotalSales] = useState([]);
  const [limitSales, setLimitSales] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [limit, setLimit] = useState(8);

  useEffect(() => {
    fetchProducts();
    fetchTotalSales();
  }, []);

  // fetch total products
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const productsData = await fetchTotalProducts();
      setTotalProducts(productsData);
      console.log(productsData);
    } catch (error) {
      console.log("error fetching products: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  // total sells
  const fetchTotalSales = async () => {
    try {
      setIsLoading(true);

      const salesData = await fetchSales()

      const { data: fetchLimitSalesData, error } = await supabase
        .from("sales")
        .select("*, products(name), users(fullname)")
        .order("created_at", { ascending: false })
        .range(0, limit - 1)

      if (error) throw error;

      setLimitSales(fetchLimitSalesData);
      setTotalSales(salesData);
    } catch (error) {
      console.log("error fetching products: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  // total stock
  const totolStock = totalProducts.reduce(
    (acc, product) => acc + product.quantity,
    0
  );

  // Total revenues
  const totalRevenueSales = totalSales.reduce(
    (acc, sale) => acc + sale.total_amount,
    0
  );

  // Low Stock
  const lowStockData = totalProducts.filter((product) => product.quantity <= 5);

  return (
    <div className=" ">
      <div>
        {/* Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 mt-6 bg-white py-6">
          {/* Total Products */}
          <div className="shadow-sm p-4  rounded-lg bg-white border-l-4 border-green-500 flex space-x-4  items-center">
            <MdOutlineProductionQuantityLimits className="bg-green-400 w-10 h-10 p-2 text-4xl font-bold rounded-full text-white" />
            <div>
              <p className="text-gray-600 text-2xl font-bold ">
                {totalProducts?.length}
              </p>
              <p className="text-sm text-gray-500 pt-1">Total Products</p>
            </div>
          </div>

          {/* Sales Revenue */}
          <div className="shadow-sm p-4  rounded-lg bg-white border-l-4 border-blue-500 flex space-x-4  items-center">
            <MdPointOfSale className="bg-blue-400 w-10 h-10 p-2 text-4xl font-bold rounded-full text-white" />
            <div>
              <p className="text-gray-600 text-2xl font-semibold ">
                {totalRevenueSales}
              </p>
              <p className="text-sm text-gray-500 pt-1">Total Sales Revenue </p>
            </div>
          </div>

          {/* Total Stock */}
          <div className="shadow-sm p-4  rounded-lg  bg-white border-l-4 border-yellow-500  flex space-x-4  items-center">
            <AiOutlineStock className="bg-yellow-400 w-10 h-10 p-1 text-4xl font-bold rounded-full text-white" />
            <div>
              <p className="text-gray-600 text-2xl font-bold ">{totolStock}</p>
              <p className="text-sm text-gray-500 pt-1">Total Stock</p>
            </div>
          </div>

          {/* Low stock */}
          <div className="shadow-sm p-4 rounded-lg bg-white border-l-4 border-red-500  flex space-x-4  items-center">
            <IoAlertSharp className="bg-red-400 w-10 h-10 p-2 text-4xl font-bold rounded-full text-white" />
            <div>
              <p className="text-gray-600 text-2xl font-bold ">
                {lowStockData?.length ? lowStockData.length : "0"}
              </p>
              <p className="text-sm text-gray-500 pt-1">Low Stock</p>
            </div>
          </div>
        </div>

        {/* Graphics and tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 mt-6 gap-4 p-4 ">
          <div className="shadow-sm bg-white rounded-lg py-4">
            <SalesChart />
          </div>

          <div className="p-4 bg-white shadow-sm rounded-lg">
            <h2 className="text-base font-bold text-gray-600 mb-4  border-b border-gray-200 pb-4">
              Recently Sales
            </h2>
            {/* Display product from supabase */}
            <div className="">
              {limitSales?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full overflow-x-auto divide-y divide-gray-200 ">
                    <thead className="bg-orange-200 ">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Name
                        </th>
                        {/* <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                        >
                          Product_Id
                        </th> */}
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
                        {/* <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                        >
                          Created_at
                        </th> */}
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {limitSales.map((product, index) => (
                        <tr 
                          key={index}
                          className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                        >
                          <td className="px-6 py-2 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {product.products.name}
                            </div>
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                                {product.product_id}
                              </div>
                            </td> */}
                          <td className="px-6 py-2 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {product.quantity_sold}
                            </div>
                          </td>
                          <td className="px-6 py-2 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {product.total_amount}
                            </div>
                          </td>
                          <td className="px-6 py-2 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {product.users.fullname}
                            </div>
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                                {product.created_at}
                              </div>
                            </td> */}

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
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
