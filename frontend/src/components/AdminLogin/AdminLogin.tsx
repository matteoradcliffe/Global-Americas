import "./AdminLogin.scss";
import { Alert, Box, Button, Link, Paper, Stack, TextField, Typography } from "@mui/material";
import { FormEvent, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase.ts";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin");
    } catch (error) {
      console.error("Error logging in user:", error);
      setPassword("");
      setErrorMessage("Login failed. Check your credentials and try again.");
    }
  };

  return (
    <Box className="admin-login-shell">
      <Box className="admin-login-copy">
        <Typography variant="overline" className="admin-login-eyebrow">
          Global Americas
        </Typography>
        <Typography variant="h2">Administrator access for the dataset library.</Typography>
        <Typography variant="body1" className="admin-login-description">
          Sign in to upload datasets, manage catalog entries, and jump directly to
          source editing tools.
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          <Box className="admin-login-pill">Curated catalog</Box>
          <Box className="admin-login-pill">CSV preview workflow</Box>
          <Box className="admin-login-pill">Firebase-backed admin actions</Box>
        </Stack>
      </Box>

      <Paper elevation={0} className="admin-login-card">
        <Typography variant="h4">Admin login</Typography>
        <Typography variant="body2" className="admin-login-card-copy">
          Use your administrator credentials to manage the catalog.
        </Typography>

        <Box component="form" onSubmit={handleSubmit} className="admin-login-form">
          <TextField
            required
            fullWidth
            id="email"
            label="Email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextField
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <Button type="submit" fullWidth variant="contained" size="large">
            Log in
          </Button>
        </Box>

        <Stack direction="row" justifyContent="space-between" className="admin-login-links">
          <Link href="/forgot-password" underline="hover">
            Forgot password?
          </Link>
          <Link href="/" underline="hover">
            View as guest
          </Link>
        </Stack>
      </Paper>
    </Box>
  );
}
