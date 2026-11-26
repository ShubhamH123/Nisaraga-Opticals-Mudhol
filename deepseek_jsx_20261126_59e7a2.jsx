// app/layout.js
import { CartProvider } from '../context/CartContext';
import './globals.css';

export const metadata = {
  title: 'Nisarga Optics | Smart Vision',
  description: 'Premium eyewear and Ray-Ban Meta.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}