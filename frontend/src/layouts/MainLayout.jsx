import { Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify'; // Installed package using npm i react-toastify
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar.jsx';

const MainLayout = () => {
    return (
        <>
            <div className='font-geist ml-8'>
                <Sidebar />
                <Outlet />
                <ToastContainer />
            </div>
        </>
    );
};
export default MainLayout;