import { Cormorant_Garamond, Jost } from "next/font/google";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-sans" });

export const metadata = {
  title: { default: "DINANT · Alta joyería", template: "%s · DINANT" },
  description: "Joyería DINANT. Anillos y collares en oro y diamantes. Pruébatelos desde tu cámara.",
};

export const viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Cabecera />
        {children}
        <Pie />
      </body>
    </html>
  );
}
