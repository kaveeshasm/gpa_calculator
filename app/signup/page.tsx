"use client";
import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "../../public/logo.png"

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        gpa: 0,
      });
      alert("Signup successful!");
      router.push("/login");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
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
  );
}