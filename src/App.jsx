import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Intro from "./pages/Intro";
import Home from "./pages/Home";
import Aayush from "./pages/Aayush";
import Ashvika from "./pages/Ashvika";

function App() {
  // Stays true while the site is open, so "Back home" does not replay the intro
  const [introDone, setIntroDone] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            introDone ? <Home /> : <Intro onDone={() => setIntroDone(true)} />
          }
        />
        <Route path="/aayush" element={<Aayush />} />
        <Route path="/ashvika" element={<Ashvika />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
