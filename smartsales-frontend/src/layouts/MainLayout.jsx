import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

function MainLayout() {
    const layoutStyle = {
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
    };

    const contentWrapperStyle = {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "28px 24px 40px",
    };

    const mainStyle = {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    };

    return (
        <div style={layoutStyle}>
            <Navbar />
            <div style={contentWrapperStyle}>
                <main style={mainStyle}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;