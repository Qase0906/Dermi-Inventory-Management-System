import React, { useEffect, useOptimistic, useState } from "react";
import { IoIosAdd } from "react-icons/io";
import { supabase } from "../lib/supabase";
import { MdDelete } from "react-icons/md";
import { TiEdit } from "react-icons/ti";
import toast from "react-hot-toast";
import { FiEye } from "react-icons/fi";
import { useAuth } from "../AuthContext/AuthContex";

const Products = () => {
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState("");
  const [supplier, setSupplier] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(false);
  const [limit, setLimit] = useState(5);  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchProducts(limit);    
  }, [limit]);

  // Clean Form
  const clearForm = () => {
    setCategory("");
    setName("");
    setPrice("");
    setQuantity("");
    setSupplier("");
  };

  const addNewProducts = async () => {
    const { data: productData, error } = await supabase
      .from("products")
      .insert({
        name,
        category,
        quantity,
        price,
        supplier,
      })
      .select("*")
      .single();

    if (error) throw error;

    if (productData) {
      // get product Id from inserted data
      const productId = productData?.id;
      const productQuantity = productData?.quantity;
      const productNote = productData?.note || "new product added";

      // Insert into stocks
      const { data: stockData, error: stockError } = await supabase
        .from("stock_movements")
        .insert({
          product_id: productId,
          type: "in",
          quantity: productQuantity,
          note: productNote,
        })
        .select("*");

      if (stockError) throw stockError;

      return stockData;
    }

    return productData;
  };

  
  const fetchProducts = async (limitCount) => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limitCount);

    if (error) throw error;

    try {
      setLoading(true);
      setProducts(data);
    } catch (error) {
      console.log("Error fetching products: ", error);
    } finally {
      setLoading(false);
    }

    return data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      name.trim() === "" ||
      category === "" ||
      price === 0 || price < 0 ||
      quantity === 0 || quantity < 0
    ) {
      setMessage("Some fields are empty or less than 0 (negative number)");

      return;
    }

    try {
      setLoading(true);

      if (isEditMode) {
        const updatedProducts = {
          name,
          category,
          quantity,
          price,
          supplier,
        };

        await updateProducts(editId, updatedProducts);
        setMessage("Successfully Added");
        toast.success("Successfully Updated", { position: "top-right" });
      } else {
        await addNewProducts();
        setMessage("Successfully Added");
        toast.success("Successfully Updated", { position: "top-right" });
      }

      clearForm();
      setIsEditMode(false);
      setShowModal(false);
      setEditId(null);
      setMessage("");

      fetchProducts(limit);
      fetchTotalProducts();
    } catch (error) {
      console.log("Error adding product", error);
      setMessage(error);
    } finally {
      setLoading(false);
    }
  };

  // Edit mode
  const handleEdit = (product) => {
    setIsEditMode(true);
    setShowModal(true);

    setEditId(product.id);

    setName(product.name);
    setCategory(product.category);
    setQuantity(product.quantity);
    setPrice(product.price);
    setSupplier(product.supplier);
  };

  // Update Product
  const updateProducts = async (editId, updatedProducts) => {
    const { data: updatedData, error } = await supabase
      .from("products")
      .update(updatedProducts)
      .eq("id", editId)
      .select("*")
      .single();

    if (error) throw new Error("Error updating products:", error);

    if (updatedData) {
      // Update stock also
      const { data: updatedStock, error } = await supabase
        .from("stock_movements")
        .insert({
          product_id: editId,
          quantity: updatedData.quantity,
          type: "adjustiment",
          note: "Product quantity updated",
        })
        .select("*");

      console.log("updated Stock", editId);
      console.log("updated Stock", updatedStock);

      if (error) throw error;

      return updatedStock;
    }

    return updatedData;
  };

  // delete
  const handleDelete = async (id) => {
    // Delete product from stock_movement table
    try {
      setLoading(true);

      // Confirm deletion
      const confirmDelete = confirm("⚠️ Do you want to delete this product?");

      if (confirmDelete) {
        // Deleting product track from stock before deleting from product
        const { error: stockError } = await supabase
          .from("stock_movements")
          .delete()
          .eq("product_id", id);

        if (stockError) {
          console.log(
            "this error occured during deleting product form Stock:",
            stockError
          );
          toast.error(
            `this error occured during deleting product form Stock: ${stockError.message} `
          );
          return;
        }

        // delete product from products
        const { data, error } = await supabase
          .from("products")
          .delete()
          .eq("id", id);

        if (error) {
          console.log(
            "this error occured during deleting product from products:",
            error
          );
          toast.error(
            `this error occured during deleting product from products: ${error.message} `
          );
          return;
        }

        fetchProducts(limit);
        fetchTotalProducts();
        return data;
      }
    } catch (error) {
      console.log("Vatal error occured:", error);
    } finally {
      setLoading(false);
    }
  };

  // cancel modal
  const cancel = () => {
    setIsEditMode(false);
    setShowModal(false);

    clearForm();
  };

  return (
    <div className="relative py-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 px-4 h-20 ">
        <h2 className="text-xl font-bold text-gray-600">
          Products{" "}
          <span className="text-xl px-2 w-5 h-5 rounded-full bg-gray-100 text-gray-400">
            {products?.length}
          </span>
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center bg-gray-300 text-white px-2 py-2 rounded-lg cursor-pointer bg-linear-to-r from-blue-500 to-indigo-600"
        >
          <IoIosAdd className="text-2xl mr-1" />
          Add product
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Create New products</h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-gray-600">Product Name</label>                
                  <input
                    type="text"
                    placeholder="Enter product name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border p-2 w-full rounded-md placeholder-gray-500"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-gray-600">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border p-2 w-full rounded-md "
                  >
                    <option value="">select</option>
                    <option value="cement">cement</option>
                    <option value="woods">woods</option>
                    <option value="steel">steel</option>
                  </select>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-gray-600">quantity</label>
                  <input
                    type="number"
                    placeholder="quantity"
                    value={quantity}
                    min={0}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="border p-2 w-full rounded-md placeholder-gray-500"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-gray-600">price</label>
                  <input
                    type="number"
                    placeholder="price"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="border p-2 w-full rounded-md placeholder-gray-500"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-gray-600">supplier (optional)</label>
                  <input
                    type="text"
                    placeholder="supplier (optional)"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="border p-2 w-full rounded-md placeholder-gray-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg cursor-pointer"
                >
                  {isEditMode
                    ? loading
                      ? "Updating..."
                      : "Update"
                    : loading
                    ? "Adding..."
                    : "Add Product"}
                </button>
              </div>
            </form>

            <button
              onClick={cancel}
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
      {products.length > 0 && (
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
                  Category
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
                  Price
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase "
                >
                  Supplier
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
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.category}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.quantity}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.price}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {product.supplier}
                    </div>
                  </td>

                  {/* Update and delete actions */}
                  <td className="flex space-x-4 items-center  py-4 whitespace-nowrap">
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

export default Products;
