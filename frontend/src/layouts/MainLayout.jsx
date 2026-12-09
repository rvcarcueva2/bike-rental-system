import { Outlet } from 'react-router-dom';
import { Toaster } from '../components/ui/sonner.jsx';
import Sidebar from '../components/Sidebar.jsx';

const MainLayout = () => {
    return (
        <>
            <div className='font-geist ml-8'>
                <Sidebar />
                <Outlet />
                {/* Top centre, so toasts don't cover a drawer's buttons on the right. */}
                <Toaster position="bottom-right" />
            </div>
        </>
    );
};
export default MainLayout;