import { FaLinkedin } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-[#006464] flex items-center justify-between px-6 py-4 mt-[1rem]">
      
      {/* Centered Text */}
      <div className="text-center flex-1">
        <p className="text-white">&copy; 2025 Kaveesha Sandeepani. All Rights Reserved.</p>
        <p className="text-white">Design and Development by Kaveesha Sandeepani.</p>
      </div>

      {/* LinkedIn Icon (Right Side) */}
      <a 
        href="https://www.linkedin.com/in/kaveesha-sandeepani-836411334/" 
        target="_blank"
      >
        <FaLinkedin className="text-white hover:rotate-12 text-[2.5rem] ml-4" />
      </a>

    </footer>
  );
}
