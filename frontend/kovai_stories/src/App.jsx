import Authpage from "./component/Auth"; 
import Home from "./component/Home";
import Cart from "./component/Cart"

import {Routes , Route} from "react-router-dom";
import { CartProvider } from "./context/CartContext";

function APP() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<Authpage />} />
        <Route path="/home" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </CartProvider>
  );
}

export default APP;


