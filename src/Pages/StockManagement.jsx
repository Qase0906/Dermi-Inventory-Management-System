import React, { useEffect, useState } from "react";
import { IoIosAdd } from "react-icons/io";
import { MdDelete } from "react-icons/md";
import { TiEdit } from "react-icons/ti";
import toast from "react-hot-toast";
import { FiEye } from "react-icons/fi";
import { supabase } from "../lib/supabase";

const StockManagement = () => {
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [oldQuantity, setOldQuantity] = useState(0);
  const [stock, setStock] = useState([]);
  const [productName, setProductName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [stockType, setStockType] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(false);
  const [limit, setLimit] = useState(5);
  const [totalProducts, setTotalProducts] = useState([]);
  

  useEffect(() => {
    fetchProductsName();
    fetchStock();
  }, []);

  //   Fetch Products
  const fetchProductsName = async () => {
    const { data, error } = await supabase.from("products").select("*");

    if (error) throw error;

    try {
      setLoading(true);
      setProducts(data);
    } catch (error) {
      console.error("error fetching product names: ", error);
    } finally {
      setLoading(false);
    }

    return data;
  };

  const fetchStock = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("stock_movements")
        .select("*, products(name)")
        .range(0, limit - 1)
        .order('created_at', {ascending: true})

      if (error) throw error;
      setStock(data);
    } catch (error) {
      console.error("error fetching product names: ", error);
    } finally {
      setLoading(false);
    }

    return data;
  };

  //   Stock
  const stockIn = async (productId) => {
    // Get current quatity in products
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select("quantity")
      .eq("id", productId)
      .single();

    if (productError) throw productError;

    const prevQuantity = Number(productData.quantity) || 0;

    // check if available enough quantity befor stoking out
    if (stockType === "out" && prevQuantity < quantity) {
      toast.error("Not enough quantity. Low Stock");
      return;
    }

    const newQuantity =
      stockType === "in"
        ? prevQuantity + Number(quantity)
        : prevQuantity - Number(quantity);

    // updata products table quantity
    const { error: updateError } = await supabase
      .from("products")
      .update({ quantity: newQuantity })
      .eq("id", productId);

    if (updateError) throw error;

    toast.success("Successfully updated stock quantity");

    // Insert into stocks
    const { data, error } = await supabase
      .from("stock_movements")
      .insert({
        product_id: productId,
        type: stockType,
        quantity,
        note,
      })
      .select("*");

    if (error) throw error;

    return data;
  };

  //   Clear form
  const clearForm = () => {
    setProductName("");
    setQuantity("");
    setNote("");
    setStockType("");
  };

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Checking feilds pefore submitting

    if (
      productName.trim() === "" ||
      stockType === "" ||
      quantity === 0 ||
      note === 0
    ) {
      setMessage("fill empty fields");
      return;
    }

    // Stock in and out function
    try {
      setLoading(true);
      await stockIn(selectedProductId);
    } catch (error) {
      console.error("error inserting in to stock:", error);
    } finally {
      setLoading(false);
    }

    setShowModal(false);
    setOldQuantity(0);
    setSelectedProductId(null);
    clearForm();
    fetchStock();
  };

  //   Get selected Product Id
  const getSelectedProductId = (p) => {
    setSelectedProductId(p.id);
    setOldQuantity(p.quantity);
  };

  return (
    <div className="relative py-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 px-4 h-20 ">
        <h2 className="text-xl font-bold text-gray-600">Stock Management </h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center bg-gray-300 text-white px-2 py-2 rounded-lg cursor-pointer bg-linear-to-r from-blue-500 to-indigo-600"
        >
          <IoIosAdd className="text-2xl mr-1" />
          Stock In/Out
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Stock IN and OUT</h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Dropdown Products Name */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="name" className="text-gray-600">
                    products name:
                  </label>
                  <select
                    value={productName}
                    id="name"
                    onChange={(e) => setProductName(e.target.value)}
                    className="border p-2 w-full rounded-md "
                  >
                    <option value="">Select Product</option>
                    {products?.length > 0 &&
                      products.map((product) => (
                        <option
                          value={product.name}
                          onClick={() => getSelectedProductId(product)}
                          key={product.id}
                        >
                          {product.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Stock Type: IN or OUT */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="name" className="text-gray-600">
                    Stock type
                  </label>
                  <select
                    value={stockType}
                    id="name"
                    onChange={(e) => setStockType(e.target.value)}
                    className="border p-2 w-full rounded-md "
                  >
                    <option value="">Select Type</option>
                    <option value="in">IN</option>
                    <option value="out">OUT</option>
                  </select>
                </div>

                {/* Quantity */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="price" className="text-gray-600">
                    quantity:
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="border p-2 w-full rounded-md placeholder-gray-500"
                  />
                  <span className="text-sm text-gray-500">
                    current quantity: {oldQuantity}
                  </span>
                </div>

                {/* Note */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="note" className="text-gray-600">
                    Note:
                  </label>
                  <textarea
                    id="note"
                    rows={5}
                    className="border p-2 w-full rounded-md placeholder-gray-400"
                    value={note}
                    placeholder="Write product note..."
                    onChange={(e) => setNote(e.target.value)}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg cursor-pointer"
                >
                  {loading ? "Creating..." : "Create Stock"}
                </button>
              </div>
            </form>

            <button
              onClick={() => setShowModal(false)}
              className="mt-4 text-sm text-gray-500 underline cursor-pointer"
            >
              Cancel
            </button>

            {message && (
              <p className="mt-3 text-center text-base text-red-500">
                {message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Display product from supabase */}
      {stock.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full overflow-x-auto divide-y divide-gray-200">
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
                  Product Id
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                >
                  Type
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
                  Note
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stock.map((product) => (
                <tr key={product.id}>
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
                    <div
                      className={`text-sm font-medium  ${
                        product.type == "in" ? "text-green-500" : "text-red-500"
                      } truncate max-w-xs`}
                    >
                      {product.type}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.quantity}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.note}
                    </div>
                  </td>

                  <td className="flex space-x-4 items-center px-6 py-4 whitespace-nowrap">
                    {/* <FiEye
                      className="text-indigo-500 cursor-pointer"
                      onClick={()=> handleDelete(product.id)}
                    /> */}
                    <TiEdit
                      className="text-green-700 cursor-pointer"
                      onClick={() => handleEdit(product)}
                    />
                    <MdDelete
                      className="text-rose-500 cursor-pointer"
                      onClick={() => handleDelete(product.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockManagement;
