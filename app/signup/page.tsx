"use client";
import { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [faculty, setFaculty] = useState("");
  const [course, setCourse] = useState("");
  const router = useRouter();

  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        university,
        faculty,
        course,
        gpa: 0,
      });
      alert("Signup successful!");
      router.push("/login");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white shadow-md rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-[#008080] mb-4">Join Your Community</h1>
        <input className="border rounded-lg w-full p-2 mb-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" className="border rounded-lg w-full p-2 mb-3" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input className="border rounded-lg w-full p-2 mb-3" placeholder="University" value={university} onChange={(e) => setUniversity(e.target.value)} />
        <input className="border rounded-lg w-full p-2 mb-3" placeholder="Faculty" value={faculty} onChange={(e) => setFaculty(e.target.value)} />
        <input className="border rounded-lg w-full p-2 mb-3" placeholder="Course" value={course} onChange={(e) => setCourse(e.target.value)} />
        <button onClick={handleSignup} className="bg-[#008080] text-white w-full py-2 rounded-lg hover:scale-105 transition">Sign Up</button>
      </div>
    </div>
  );
}
