import "./globals.css";

export const metadata = {
  title: "Aniket Bharane | Software Engineer",
  description: "Software engineer building full-stack products: React and Next.js frontends, Python and FastAPI backends, PostgreSQL and Redis data layers, and cloud deployments.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased">
      <body className="w-screen h-screen overflow-hidden bg-ink text-ink">
        {children}
      </body>
    </html>
  );
}
