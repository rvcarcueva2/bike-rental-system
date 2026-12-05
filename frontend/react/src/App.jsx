import { useState } from 'react'
import './index.css'
import { Route, createBrowserRouter, createRoutesFromElements, RouterProvider } from 'react-router-dom'
import MainLayout from "./layouts/MainLayout.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";

function App() {

 const router = createBrowserRouter(
   createRoutesFromElements(
       <Route path='/' element={<MainLayout/> }>
           <Route index element={<DashboardPage/>}/>
       </Route>
   )
 );
    return <RouterProvider router={router}/>;
}

export default App
