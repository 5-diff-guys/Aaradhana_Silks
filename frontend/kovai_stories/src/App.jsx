import Authpage from "./pages/Auth"; 
import Home from "./component/Home";

import {Routes , Route} from "react-router-dom";

function APP() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Authpage />} />
        <Route path="/home" element={<Home />} />
      </Routes>
    </>
  );
}

export default APP;