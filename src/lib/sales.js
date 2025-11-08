import { supabase } from "./supabase"

// export const sales = async(salesData) => {

//     const newSales = {
//         product_id: salesData.selectedProductId,
//         quantity_sold: salesData.quantitySold,
//         sold_by: salesData.user,
//         total_amount: salesData.totalAmount
//     }

//     const {data, error} = await supabase
//         .from('sales')
//         .insert(newSales)
//         .select('*')
        

//     if(error) throw error;



//     return data;
// }

// Fetch sales
  

export const fetchSales = async () => {

    const { data, error } = await supabase
        .from("sales")
        .select("*, products(name), users(fullname)")
        .order('created_at', {ascending: false})

    if (error) throw error;

   
    return data;
  };



