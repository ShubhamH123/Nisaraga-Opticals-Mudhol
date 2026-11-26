// app/page.js
import Link from "next/link";
import { getProducts } from "../lib/shopify";

export default async function Home() {
  const products = await getProducts();
  
  // Find Ray-Ban for hero section
  const heroProduct = products.find(p => p.node.handle.includes('rayban')) || products[0]?.node;

  return (
    <main className="min-h-screen bg-[#050505] text-white p-8 relative overflow-hidden bg-grid">
      
      <nav className="relative z-10 flex justify-between items-center border-b border-[#00ffcc]/30 pb-4 mb-12">
        <div className="text-xl font-bold tracking-widest text-[#00ffcc]">NISARGA // OPTICS</div>
        <div className="flex gap-8 text-sm text-gray-400">
          <Link href="#" className="hover:text-[#00ffcc] transition">SMART_FRAMES</Link>
          <Link href="#" className="hover:text-[#00ffcc] transition">LENS_TECH</Link>
        </div>
      </nav>

      <section className="relative z-10 flex flex-col items-center justify-center h-[60vh] text-center mb-20">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mix-blend-difference mb-6">
          SMART VISION.
        </h1>
        {heroProduct && (
          <Link href={`/product/${heroProduct.handle}`}>
            <button className="border border-[#00ffcc] text-[#00ffcc] px-8 py-3 hover:bg-[#00ffcc] hover:text-black transition-colors font-bold tracking-wider">
              CONFIGURE {heroProduct.title.toUpperCase()}
            </button>
          </Link>
        )}
      </section>

      <section className="relative z-10 max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-white">/ SELECT_FRAME</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(({ node: product }) => {
            const imageUrl = product.images?.edges[0]?.node?.url;
            const price = product.variants?.edges[0]?.node?.price?.amount;

            return (
              <Link key={product.id} href={`/product/${product.handle}`}>
                <div className="border border-gray-800 p-4 relative group hover:border-[#00ffcc] transition-colors cursor-pointer bg-[#0a0a0a]/80 backdrop-blur-sm h-full flex flex-col justify-between">
                  
                  <div className="flex justify-between text-xs text-gray-500 mb-4">
                    <span>{product.vendor}</span>
                  </div>

                  <div className="h-40 w-full flex items-center justify-center mb-4 relative">
                    <div className="absolute inset-0 bg-[#00ffcc]/10 opacity-0 group-hover:opacity-100 transition-opacity blur-xl rounded-full"></div>
                    {imageUrl && <img src={imageUrl} alt={product.title} className="max-h-full object-contain relative z-10 grayscale group-hover:grayscale-0 transition-all duration-300 mix-blend-screen" />}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white mb-1 truncate">{product.title}</h3>
                    <div className="flex justify-between items-center mt-4 border-t border-gray-800 pt-3">
                      <div className="text-[#00ffcc] font-bold">₹{parseFloat(price).toFixed(2)}</div>
                      <button className="text-xs border border-[#00ffcc]/50 text-[#00ffcc] px-3 py-1 group-hover:bg-[#00ffcc] group-hover:text-black transition-colors">
                        RX_CONFIG
                      </button>
                    </div>
                  </div>

                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}