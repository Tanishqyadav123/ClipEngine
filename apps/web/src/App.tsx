import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./myComponents/Home";
import { ProtectedRoute } from "./Provider/ProtectedRoute";
import AuthPage from "./myComponents/AuthPage";
import { UploadPage } from "./myComponents/UploadPage";

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/upload" element={<UploadPage />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
