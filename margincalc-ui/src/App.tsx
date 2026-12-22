import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import SkuListPage from "./pages/SkuListPage";
import CalculatorPage from "./pages/CalculatorPage";
import FeeSettingsPage from "./pages/FeeSettingsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/skus" replace />} />
          <Route path="/skus" element={<SkuListPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/fees" element={<FeeSettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
