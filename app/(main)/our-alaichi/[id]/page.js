import { notFound } from 'next/navigation';
import ProductDetail from './ProductDetail';

const API = process.env.NEXT_PUBLIC_API_URL;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) return {};
  return { title: p.title, description: p.description || `Buy ${p.title} at NPR ${p.price}` };
}

async function getProduct(id) {
  try {
    const res = await fetch(`${API}/products/${id}`, { next: { revalidate: 0 } });
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
