
import './index.css'
import { Route, createBrowserRouter, createRoutesFromElements, RouterProvider } from 'react-router-dom'
import MainLayout from "./layouts/MainLayout.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import VehiclesPage from "./pages/VehiclesPage.jsx";

function App() {

 const router = createBrowserRouter(
   createRoutesFromElements(
       <Route path='/' element={<MainLayout/> }>
           <Route index element={<DashboardPage/>}/>
           <Route path='/vehicles' element={<VehiclesPage/>}/>
       </Route>
   )
 );
    return <RouterProvider router={router}/>;
}

export default App
