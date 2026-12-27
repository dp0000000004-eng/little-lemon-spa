import Main from './components/pages/Main.jsx'
import Menu from './components/pages/MenuItems.jsx'
import Reservation from './components/pages/Reservation.jsx'
import NavBar from './components/NavBar.jsx'
import { BrowserRouter, Routes, Route } from "react-router";

function App() {

  return (
    <BrowserRouter>
     <NavBar />

      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/menus" element={<Menu />} />
        <Route path="/reservation" element={<Reservation />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
