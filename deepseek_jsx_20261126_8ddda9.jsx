// app/product/[handle]/page.js
"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProduct, addToCart } from "../../../lib/shopify";
import { useCart } from "../../../context/CartContext";

const lenses = [
  { id: "l1", name: "Nova Fino Blumax Satin 1.56", price: 1750, desc: "Filters blue light. Sharper vision." },
  { id: "l2", name: "Nova Rx Single Vision 1.60", price: 6600, desc: "Thinner & lighter. UV protection." },
  { id: "l3", name: "Transitions Gen 8 1.50", price: 8700, desc: "Darkens outdoors, clear indoors." }
];

export default function ProductPage() {
  const { handle } = useParams();
  const router = useRouter();
  const { cartId, updateCartData } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const [sph, setSph] = useState("");
  const [cyl, setCyl] = useState("");
  const [axis, setAxis] = useState("");
  const [selectedLens, setSelectedLens] = useState(lenses[0]);

  useEffect(() => {
    async function fetchProduct() {
      const data = await getProduct(handle);
      setProduct(data);
      setLoading(false);
    }
    if (handle) fetchProduct();
  }, [handle]);

  const handleAddToCart = async () => {
    if (!sph) {
      alert("SYSTEM ERROR: SPH value required.");
      return;
    }
    if (!cartId) {
      alert("Cart initializing. Please wait a moment.");
      return;
    }

    setIsAdding(true);
    const variantId = product.variants.edges[0].node.id;

    const updatedCart = await addToCart(cartId, variantId, 1, {
      lensName: selectedLens.name,
      lensPrice: selectedLens.price,
      sph,
      cyl,
      axis
    });

    setIsAdding(false);

    if (updatedCart) {
      updateCartData(updatedCart);
      window.location.href = updatedCart.checkoutUrl;
    } else {
      alert("Failed to add to cart. Check console.");
    }
  };

  if (loading) return <div className="min-h-screen bg-[#050505] text-[#00ffcc] flex items-center justify-center font-mono">LOADING_SYSTEM...</div>;
  if (!product) return <div className="min-h-screen bg-[#050505] text-red-500 flex items-center justify-center font-mono">ERROR: PRODUCT_NOT_FOUND</div>;

  const framePrice = parseFloat(product.variants.edges[0].node.price.amount);
  const totalPrice = framePrice + selectedLens.price;
  const imageUrl = product.images?.edges[0]?.node?.url;

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8 bg-grid flex flex-col md:flex-row gap-12">
      
      <div className="flex-1 flex flex-col justify-center items-center relative">
        <button onClick={() => router.push('/')} className="absolute top-0 left-0 text-[#00ffcc] text-sm hover:underline">
          &lt; RETURN_TO_GRID
        </button>
        
        <div className="relative w-full max-w-lg aspect-square flex items-center justify-center border border-gray-800 bg-[#0a0a0a]">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#00ffcc]"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#00ffcc]"></div>
          
          {imageUrl && <img src={imageUrl} alt={product.title} className="w-3/4 object-contain mix-blend-screen" />}
        </div>
        
        <div className="mt-8 text-center">
          <h1 className="text-4xl font-black mb-2">{product.title}</h1>
          <p className="text-gray-400 text-sm">{product.description}</p>
          <p className="text-2xl text-[#00ffcc] mt-4 font-bold">₹{framePrice}</p>
        </div>
      </div>

      <div className="flex-1 flex justify-center items-center">
        <div className="bg-[#0a0a0a] border border-gray-800 text-gray-300 p-6 w-full max-w-md relative">
          
          <h2 className="text-xl text-white font-bold mb-6 flex items-center gap-2 border-b border-gray-800 pb-4">
            <span className="text-[#00ffcc]">//</span> PRESCRIPTION_ENTRY
          </h2>

          <div className="flex gap-4 mb-6">
            <button className="flex-1 border border-[#00ffcc] text-[#00ffcc] py-2 text-sm bg-[#00ffcc]/10">RIGHT EYE (OD)</button>
            <button className="flex-1 border border-gray-700 text-gray-500 py-2 text-sm hover:border-gray-500">LEFT EYE (OS)</button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div>
              <label className="block text-xs text-gray-500 mb-1">SPH</label>
              <input type="text" placeholder="0.00" value={sph} onChange={(e) => setSph(e.target.value)} className="w-full bg-transparent border-b border-gray-600 text-white p-2 focus:outline-none focus:border-[#00ffcc] text-center" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">CYL</label>
              <input type="text" placeholder="0.00" value={cyl} onChange={(e) => setCyl(e.target.value)} className="w-full bg-transparent border-b border-gray-600 text-white p-2 focus:outline-none focus:border-[#00ffcc] text-center" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">AXIS</label>
              <input type="text" placeholder="0" value={axis} onChange={(e) => setAxis(e.target.value)} className="w-full bg-transparent border-b border-gray-600 text-white p-2 focus:outline-none focus:border-[#00ffcc] text-center" />
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-xs text-gray-500 mb-3">SELECT LENS_TECH</label>
            <div className="space-y-2">
              {lenses.map(lens => (
                <div key={lens.id} onClick={() => setSelectedLens(lens)} className={`p-3 border cursor-pointer transition-all ${selectedLens.id === lens.id ? 'border-[#00ffcc] bg-[#00ffcc]/5' : 'border-gray-700 hover:border-gray-500'}`}>
                  <div className="flex justify-between text-sm text-white">
                    <span>{lens.name}</span>
                    <span>+ ₹{lens.price}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{lens.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleAddToCart} disabled={isAdding} className={`w-full ${isAdding ? 'bg-gray-600' : 'bg-[#00ffcc]'} text-black font-bold py-3 text-sm hover:bg-white transition-colors flex justify-between px-4 items-center`}>
            <span>{isAdding ? 'TRANSMITTING...' : 'ADD TO CART & CHECKOUT'}</span>
            <span>₹ {totalPrice}</span>
          </button>
          
          <div className="text-center text-xs text-gray-600 mt-4">
            SYSTEM STATUS: <span className="text-green-500">READY</span> // SECURE CHECKOUT VIA SHOPIFY
          </div>
        </div>
      </div>
    </div>
  );
}