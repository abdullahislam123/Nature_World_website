import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import LandingPage from "./pages/LandingPage";
import WorldMapPage from "./pages/WorldMapPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/worlds" element={<WorldMapPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
