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

const router = createBrowserRouter(
    createRoutesFromElements(
        <Route path="/" element={<MainLayout/>}>
            <Route index element={<DashboardPage/>}/>
            <Route path="/bikes" element={<BikesPage/>}/>
            <Route path="/rentals" element={<RentalsPage/>}/>
            <Route path="/payments" element={<PaymentsPage/>}/>
            <Route path="/settings" element={<SettingsPage/>}/>
        </Route>
    )
);

function App() {
    return <RouterProvider router={router}/>;
}

export default App;