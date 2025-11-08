import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// ----------------------
// 🔹 CORS CONFIG
// ----------------------
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}
// ----------------------
// 🔹 ENV VARIABLES
// ----------------------
const supabaseUrl = Deno.env.get("VITE_SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("MY_SUPABASE_SERVICE_ROLE_KEY");
// ----------------------
// 🔹 Create Supabase Clients
// ----------------------
// 1️⃣ For admin verification (normal user JWT)
const supabaseAuth = createClient(supabaseUrl, supabaseServiceRoleKey);
// 2️⃣ For creating users (Service Role Key)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
// ----------------------
// 🔹 MAIN FUNCTION
// ----------------------
serve(async (req)=>{
  try {
    console.log("🔹 Request received:", req.method);
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      console.log("🔹 OPTIONS preflight request");
      return new Response(null, {
        status: 204,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 1️⃣ Verify admin user
    // ----------------------
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.log("⚠️ Missing Authorization header");
      return new Response(JSON.stringify({
        error: "Missing Authorization"
      }), {
        status: 401,
        headers: corsHeaders()
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser(token);
    if (userError || !user) {
      console.log("⚠️ Invalid user token", userError);
      return new Response(JSON.stringify({
        error: "Invalid user token"
      }), {
        status: 401,
        headers: corsHeaders()
      });
    }
    console.log("✅ Admin token verified:", user.id);
    // Check role in users table
    const { data: profile, error: profileError } = await supabaseAuth.from("users").select("role").eq("id", user.id).single();
    if (profileError || !profile) {
      console.log("⚠️ Profile not found", profileError);
      return new Response(JSON.stringify({
        error: "Profile not found"
      }), {
        status: 404,
        headers: corsHeaders()
      });
    }
    if (profile.role !== "admin") {
      console.log("⚠️ Forbidden - Not admin", profile.role);
      return new Response(JSON.stringify({
        error: "Forbidden - Not Admin"
      }), {
        status: 403,
        headers: corsHeaders()
      });
    }
    console.log("✅ Admin role verified");
    // ----------------------
    // 2️⃣ Parse request body
    // ----------------------
    const body = await req.json().catch(()=>null);
    if (!body) {
      console.log("⚠️ Invalid JSON body");
      return new Response(JSON.stringify({
        error: "Invalid JSON body"
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    const { email, password, role, full_name } = body;
    if (!email || !password || !role) {
      console.log("⚠️ Missing required fields", body);
      return new Response(JSON.stringify({
        error: "Missing required fields"
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 3️⃣ Create new user using Service Role Key
    // ----------------------
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      // email_confirm: true,
      user_metadata: {
        role,
        full_name
      }
    });
    if (createError) {
      console.log("⚠️ Failed to create user", createError);
      return new Response(JSON.stringify({
        error: createError.message
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    console.log("✅ New user created:", newUser.user.id);
    // ----------------------
    // 4️⃣ Insert profile into users table
    // ----------------------
    await supabaseAdmin.from("users").insert({
      id: newUser.user.id,
      fullname: full_name,
      role,
      avatar_url: null
    });
    console.log("✅ Profile inserted into users table");
    // ----------------------
    // 5️⃣ Return success
    // ----------------------
    return new Response(JSON.stringify({
      user: newUser.user
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders()
      }
    });
  } catch (error) {
    console.error("🔥 Unexpected error:", error);
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: 500,
      headers: corsHeaders()
    });
  }
});








// Second version of edge functions
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// ----------------------
// 🔹 CORS CONFIG
// ----------------------
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}
// ----------------------
// 🔹 ENV VARIABLES
// ----------------------
const supabaseUrl = Deno.env.get("VITE_SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("MY_SUPABASE_SERVICE_ROLE_KEY");
// ----------------------
// 🔹 Create Supabase Clients
// ----------------------
const supabaseAuth = createClient(supabaseUrl, supabaseServiceRoleKey);
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
// ----------------------
// 🔹 MAIN FUNCTION
// ----------------------
serve(async (req)=>{
  try {
    console.log("🔹 Request received:", req.method);
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 1️⃣ Verify admin user
    // ----------------------
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({
        error: "Missing Authorization"
      }), {
        status: 401,
        headers: corsHeaders()
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({
        error: "Invalid user token"
      }), {
        status: 401,
        headers: corsHeaders()
      });
    }
    // Check admin role in users table
    const { data: profile } = await supabaseAuth.from("users").select("role").eq("id", user.id).maybeSingle(); // avoids error if row missing
    if (!profile) {
      return new Response(JSON.stringify({
        error: "Admin profile not found"
      }), {
        status: 404,
        headers: corsHeaders()
      });
    }
    if (profile.role !== "admin") {
      return new Response(JSON.stringify({
        error: "Forbidden - Not Admin"
      }), {
        status: 403,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 2️⃣ Parse request body
    // ----------------------
    const body = await req.json().catch(()=>null);
    if (!body) {
      return new Response(JSON.stringify({
        error: "Invalid JSON body"
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    const { email, password, role, full_name } = body;
    if (!email || !password || !role) {
      return new Response(JSON.stringify({
        error: "Missing required fields"
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 3️⃣ Check if user already exists
    // ----------------------
    const { data: existingUser } = await supabaseAdmin.from("users").select("id").eq("email", email).maybeSingle();
    if (existingUser) {
      return new Response(JSON.stringify({
        error: "User with this email already exists"
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 4️⃣ Create new user
    // ----------------------
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role,
        full_name
      }
    });
    if (createError) {
      return new Response(JSON.stringify({
        error: createError.message
      }), {
        status: 400,
        headers: corsHeaders()
      });
    }
    // ----------------------
    // 5️⃣ Insert profile into users table
    // ----------------------
    await supabaseAdmin.from("users").insert({
      id: newUser.user.id,
      email,
      fullname: full_name,
      role,
      avatar_url: null
    });
    // ----------------------
    // 6️⃣ Return success
    // ----------------------
    return new Response(JSON.stringify({
      user: newUser.user
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders()
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: 500,
      headers: corsHeaders()
    });
  }
});

