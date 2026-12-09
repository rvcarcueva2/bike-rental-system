import "./index.css";
import {
    Route,
    createBrowserRouter,
    createRoutesFromElements,
    RouterProvider,
} from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import BikesPage from "./pages/BikesPage.jsx";
import RentalsPage from "./pages/RentalsPage.jsx";
import PaymentsPage from "./pages/PaymentsPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import AuthProvider from "./context/AuthProvider.jsx";

const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route path="/login" element={<LoginPage/>}/>
            {/* Every other page needs a signed-in user. */}
            <Route path="/" element={<RequireAuth><MainLayout/></RequireAuth>}>
                <Route index element={<DashboardPage/>}/>
                <Route path="/bikes" element={<BikesPage/>}/>
                <Route path="/rentals" element={<RentalsPage/>}/>
                <Route path="/payments" element={<PaymentsPage/>}/>
                <Route path="/settings" element={<SettingsPage/>}/>
            </Route>
        </>
    )
);

function App() {
    return (
        <AuthProvider>
            <RouterProvider router={router}/>
        </AuthProvider>
    );
}

export default App;