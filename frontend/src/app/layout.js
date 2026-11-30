import "./globals.css";
export const metadata = {
  title: "AwaazSetu",
  description: "Citizen Infrastructure Grievance Assistance Portal",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
