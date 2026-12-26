import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Main from './components/pages/Main.jsx'
import Menu from './components/pages/MenuItems.jsx'
import NavBar from './components/NavBar.jsx'
import { BrowserRouter, Routes, Route, NavLink } from "react-router";

function App() {

  return (
    <BrowserRouter>
     <NavBar />

      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/menus" element={<Menu />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
