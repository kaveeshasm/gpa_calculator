"use client";
import { Archivo_Black } from "next/font/google";
import GraduateHat from "./graduation-hat.png";
import GPACalculator from "./GPACalculator";
import Link from "next/link";
import Logo from "../public/logo.png"
import Footer from "./Footer/page"; 

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export default function Home() {

  const scrollToCalculator = () => {
    const section = document.getElementById("calculator-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="h-screen bg-[url('/background.png')] bg-cover bg-center bg-no-repeat">
      <div className="absolute top-6 left-0 w-full flex justify-between px-6">
      <div>
        <img src={Logo.src} alt="Logo" className="w-[4rem] h-[4rem] lg:w-[7rem] lg:h-[7rem] ml-[0.5rem] lg:ml-[2rem]" />
      </div>

      <Link href="/signup">
        <button className="bg-[#008080] p-1 text-white font-semibold px-1.5 py-0.6 lg:px-5 lg:py-2 rounded-xl shadow-md hover:bg-[#009999] hover:scale-105 transition">
          Join Your Community
        </button>
      </Link>
    </div>


      <div className="flex flex-col items-center justify-center text-center">
        <img src={GraduateHat.src} alt="Graduation Hat" className="w-32 h-32 mt-18 lg:mt-15 animate-bounce" />
        <h1 className={`text-[2.3rem] lg:text-[5rem] text-[#008080] mb-4 ${archivoBlack.className}`}>
          GPA+
        </h1>
          <p className="text-lg text-black font-bold max-w-md mb-20">
            Easily calculate your GPA and keep track of your academic performance with our simple and accurate tool.
          </p>
        <button
          onClick={scrollToCalculator}
          className="bg-[#008080] text-white text-[2rem] px-12 py-2 rounded-full shadow-md hover:bg-[#009999] hover:scale-105 transition duration-300 mb-[17.8rem] lg:mb-[7.1rem]"
        >
          Start
        </button>
        <section id="calculator-section">
          <GPACalculator />
        </section>
      </div>
      <Footer />
    </div>
  );
}
