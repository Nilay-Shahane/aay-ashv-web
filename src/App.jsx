import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Aayush from "./pages/Aayush";
import Ashvika from "./pages/Ashvika";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/aayush" element={<Aayush />} />
        <Route path="/ashvika" element={<Ashvika />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
