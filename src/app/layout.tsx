import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="flex">

          <Sidebar />

          <div className="flex-1">
            <Header />

            <main className="p-6 bg-gray-50 min-h-screen">
              {children}
            </main>

          </div>

        </div>
      </body>
    </html>
  );
}
