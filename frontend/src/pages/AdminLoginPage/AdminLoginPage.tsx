import "./AdminLoginPage.scss";
import { Box } from "@mui/material";
import AdminLogin from "../../components/AdminLogin/AdminLogin.tsx";

export default function AdminLoginPage() {
  return (
    <Box className="admin-login-page">
      <AdminLogin />
    </Box>
  );
}
