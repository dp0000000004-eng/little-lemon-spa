import Main from './components/pages/Main.jsx'
import Menu from './components/pages/MenuItems.jsx'
import Reservation from './components/pages/Reservation.jsx'
import AdminBilling from './components/pages/AdminBilling.jsx'
import NavBar from './components/NavBar.jsx'
import { BrowserRouter, Routes, Route, useLocation } from "react-router";

const AppRoutes = () => {
  const adminRoute = import.meta.env.VITE_ADMIN_ROUTE || '/staff-console'
  const location = useLocation()
  const isAdminRoute = location.pathname === adminRoute

  return (
    <>
      {!isAdminRoute && <NavBar />}
      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/menus" element={<Menu />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path={adminRoute} element={<AdminBilling />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App
