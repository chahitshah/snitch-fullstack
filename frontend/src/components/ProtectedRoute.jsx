import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }) => {

    const { user, isInitialized } = useSelector(
        (state) => state.auth
    );

    // Step 1: Wait for authentication initialization
    if (!isInitialized) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#f5f5f1]">
                <p className="text-sm font-medium text-[#526653]" role="status">Checking your session…</p>
            </main>
        );
    }

    // Step 2: Check whether the user is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Step 3: Check user role
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    // Step 4: Allow access
    return <Outlet />;
};

export default ProtectedRoute;
