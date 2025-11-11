"use client";
import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "../../public/logo.png";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // --- State for the Modal ---
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState<'success' | 'error'>('success');

  // --- Updated handleSignup function ---
  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        gpa: 0,
      });

      // Set modal for success
      setModalMessage("Signup successful!");
      setModalType('success');
      setShowModal(true);

      // Redirect after a 2-second delay
      setTimeout(() => {
        router.push("/login");
      }, 2000);

    } catch (error: any) {
      // Set modal for error
      setModalMessage(error.message);
      setModalType('error');
      setShowModal(true);
    }
  };

  return (
    <>
      <div className="flex flex-col items-center min-h-screen bg-gray-50">
        <div className="mt-[2rem]">
          <img src={Logo.src} alt="Logo" className="w-[10rem] h-[10rem] mb-[4rem]" />
        </div>
        <div className="bg-white shadow-md rounded-2xl p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-[#008080] mb-4">Join Your Community</h1>
          <input className="border rounded-lg w-full text-black p-2 mb-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" className="border rounded-lg w-full text-black p-2 mb-3" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={handleSignup} className="bg-[#008080] text-white w-full py-2 rounded-lg hover:scale-105 transition mb-[2.5rem]">Sign Up</button>
          <div className="flex items-center justify-center text-black"><span className="">Have an account?</span>&nbsp;<span className="text-[#008080]"><Link href="/login">Log in</Link></span></div>
        </div>
      </div>

      {/* --- MODAL / POPUP --- */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)} // Close on backdrop click
        >
          <div
            className="bg-white rounded-lg shadow-xl p-8 max-w-lg mx-4 transform transition-all"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
          >
            <div className="flex flex-col items-center">
              {/* Icon Container */}
              <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${modalType === 'success' ? 'bg-green-100' : 'bg-red-100'}`}>
                {/* Success Icon (Checkmark) */}
                {modalType === 'success' && (
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                )}
                {/* Error Icon (X) */}
                {modalType === 'error' && (
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                )}
              </div>

              {/* Message */}
              <p className="mt-4 text-center text-gray-700">{modalMessage}</p>

              {/* Close Button */}
              <button
                onClick={() => setShowModal(false)}
                className="mt-6 w-full px-4 py-2 bg-[#008080] text-white font-medium rounded-md hover:bg-[#006666] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#008080]"
              >
                Ok
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}