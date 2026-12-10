import "./App.css";
import { Route, Routes } from "react-router-dom";
import { Players } from "./pages/Players";
import { PlayerProfile } from "./pages/PlayerProfile";

function App() {
  return (
    <>
      <Routes>
        <Route path="/players" element={<Players />}></Route>
        <Route path="/players/:username" element={<PlayerProfile />}></Route>
      </Routes>
    </>
  );
}

export default App;
