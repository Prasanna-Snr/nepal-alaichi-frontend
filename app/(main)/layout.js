import TopBar from '../components/TopBar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { CartProvider } from '../context/CartContext';

export default function MainLayout({ children }) {
  return (
    <CartProvider>
      <TopBar />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </CartProvider>
  );
}
