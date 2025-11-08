import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router";
import "./App.css";
import SignInPage from "./Pages/SignInPage";
import DashboadLayout from "./Components/DashboadLayout";
import AdminDashboard from "./Pages/AdminDashboard";
import Products from "./Pages/Products";
import Sales from "./Pages/Sales";
import ProtectedRout from "./Components/ProtectedRout";
import UnauthenticatedRoute from "./Components/UnauthenticatedRoute";
import CashierDashboard from "./Pages/CashierDashboard";
import UsersPage from "./Pages/usersPage";
import StockManagement from "./Pages/StockManagement";
import ReportPage from "./Pages/ReportPage";
import ChangePasswordPage from "./Pages/ChangePasswordPage";
import ProfilePage from "./Pages/ProfilePage";

function App() {
  return (
    <div>
      <Routes>
        {/* Unauthenticated Routes */}
        <Route path="/" element={<Navigate to="/signin" replace />} />
        <Route
          path="/signin"
          element={
            <UnauthenticatedRoute>
              <SignInPage />
            </UnauthenticatedRoute>
          }
        />

        {/* Authenticated Routes */}

        {/* Admin Dashboard */}
        <Route path="/admindashboard" element={<DashboadLayout />}>
          <Route
            index
            element={
              <ProtectedRout>
                <AdminDashboard />
              </ProtectedRout>
            }
          />
          <Route
            path="products"
            element={
              <ProtectedRout>
                <Products />
              </ProtectedRout>
            }
          />
          <Route
            path="sales"
            element={
              <ProtectedRout>
                <Sales />
              </ProtectedRout>
            }
          />
          <Route
            path="stockmanagement"
            element={
              <ProtectedRout>
                <StockManagement />
              </ProtectedRout>
            }
          />
          <Route
            path="report"
            element={
              <ProtectedRout>
                <ReportPage />
              </ProtectedRout>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRout>
                <UsersPage />
              </ProtectedRout>
            }
          />
          <Route
            path="changepassword"
            element={
              <ProtectedRout>
                <ChangePasswordPage />
              </ProtectedRout>
            }
          />

          <Route
            path="profilepage"
            element={
              <ProtectedRout>
                <ProfilePage />
              </ProtectedRout>
            }
          />

        </Route>

        {/* Cashier Dashboard */}
        <Route path="/cashierdashboard" element={<DashboadLayout />}>
          <Route
            index
            element={
              <ProtectedRout>
                <CashierDashboard />
              </ProtectedRout>
            }
          />

          <Route
            path="sales"
            element={
              <ProtectedRout>
                <Sales />
              </ProtectedRout>
            }
          />

          <Route
            path="changepassword"
            element={
              <ProtectedRout>
                <ChangePasswordPage />
              </ProtectedRout>
            }
          />
          <Route
            path="profilepage"
            element={
              <ProtectedRout>
                <ProfilePage />
              </ProtectedRout>
            }
          />


        </Route>
        
      </Routes>

      <Toaster />
    </div>
  );
}

export default App;
