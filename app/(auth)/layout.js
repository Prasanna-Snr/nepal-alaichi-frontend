/*
  Auth layout — used by /login and /signup.
  Full-screen centered pages — no TopBar, Navbar, or Footer.
  The "(auth)" folder is a Next.js route group: parentheses mean it doesn't change the URL.
*/
export default function AuthLayout({ children }) {
  return <>{children}</>;
}
