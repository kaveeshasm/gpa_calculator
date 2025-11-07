"use client";
import { useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
  onSnapshot,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import GPACalculator from "../GPACalculator"; // Import your GPA calculator component

interface GPAEntry {
  name: string;
  gpa: number;
}

interface User {
  id?: string;
  email: string;
  gpa: number;
  course: string;
  gpaHistory?: GPAEntry[];
}

export default function Community() {
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [gpaHistory, setGpaHistory] = useState<GPAEntry[]>([]);
  const [newGpaName, setNewGpaName] = useState("");
  const [currentGpa, setCurrentGpa] = useState(0);
  const router = useRouter();

  useEffect(() => {
  const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    try {
      const userQuery = query(collection(db, "users"), where("email", "==", currentUser.email));
      const snapshot = await getDocs(userQuery);

      if (snapshot.empty) {
        console.error("❌ No user found in Firestore.");
        return;
      }

      const userDoc = snapshot.docs[0];
      const userData = userDoc.data() as User;
      setUser({ ...userData, id: userDoc.id }); // ✅ store doc ID
      setGpaHistory(userData.gpaHistory || []);

      // Real-time leaderboard updates
      const leaderboardQuery = query(collection(db, "users"), where("course", "==", userData.course));
      const unsubscribeLeaderboard = onSnapshot(leaderboardQuery, (snap) => {
        const users = snap.docs.map((doc) => doc.data() as User);
        const sorted = users.sort((a, b) => b.gpa - a.gpa);
        setLeaderboard(sorted);
      });

      return () => unsubscribeLeaderboard();
    } catch (error) {
      console.error("Error loading user:", error);
    }
  });

  return () => unsubscribeAuth();
}, [router]);


  const userRank = leaderboard.findIndex((u) => u.email === user?.email) + 1;

  // 🔹 Calculate Final GPA
  const calculateFinalGPA = (list: GPAEntry[]) => {
    if (list.length === 0) return 0;
    const total = list.reduce((sum, entry) => sum + entry.gpa, 0);
    return parseFloat((total / list.length).toFixed(2));
  };

  // 🔹 Add GPA Entry
  const addGpaEntry = async () => {
  if (!newGpaName || currentGpa === 0 || !user?.id) {
    console.error("❌ Missing name, GPA, or user ID.");
    return;
  }

  const updatedList = [...gpaHistory, { name: newGpaName, gpa: currentGpa }];
  const newFinalGPA = calculateFinalGPA(updatedList);

  try {
    const userRef = doc(db, "users", user.id); // ✅ use doc ID correctly
    await updateDoc(userRef, {
      gpa: newFinalGPA,
      gpaHistory: updatedList,
    });

    console.log("✅ GPA added successfully!");
    setGpaHistory(updatedList);
    setUser({ ...user, gpa: newFinalGPA });
    setNewGpaName("");
  } catch (error) {
    console.error("❌ Firestore update failed:", error);
  }
};

  // 🔹 Remove GPA Entry
  const removeGpaEntry = async (name: string) => {
  if (!user?.id) return;
  const updatedList = gpaHistory.filter((entry) => entry.name !== name);
  const newFinalGPA = calculateFinalGPA(updatedList);

  try {
    const userRef = doc(db, "users", user.id);
    await updateDoc(userRef, {
      gpa: newFinalGPA,
      gpaHistory: updatedList,
    });

    console.log("✅ GPA entry removed!");
    setGpaHistory(updatedList);
    setUser({ ...user, gpa: newFinalGPA });
  } catch (error) {
    console.error("❌ Failed to remove GPA entry:", error);
  }
};


  if (!user) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold text-[#008080] mb-4">Welcome to Your Community</h1>
      <p className="text-gray-700 mb-2">Your GPA: {user.gpa.toFixed(2)}</p>
      <p className="text-gray-700 mb-6">Your Rank in {user.course}: {userRank}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl">
        {/* Left Side - GPA Calculator & History */}
        <div className="bg-white shadow-md rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-[#008080] mb-3">GPA Calculator</h2>

          {/* GPA Calculator */}
          <GPACalculator onGpaCalculated={setCurrentGpa} />

          <div className="mt-4">
            <input
              type="text"
              placeholder="Semester name (e.g., 1st Semester)"
              value={newGpaName}
              onChange={(e) => setNewGpaName(e.target.value)}
              className="border border-gray-300 p-2 rounded-md w-full mb-2"
            />
            <button
              onClick={addGpaEntry}
              className="bg-[#008080] text-white px-4 py-2 rounded-md w-full"
            >
              Add GPA to History
            </button>
          </div>

          {/* GPA History */}
          <h3 className="text-lg font-semibold mt-6 mb-2 text-[#008080]">GPA History</h3>
          <ul>
            {gpaHistory.map((entry, idx) => (
              <li key={idx} className="flex justify-between items-center border-b py-2">
                <span>{entry.name}: {entry.gpa}</span>
                <button
                  onClick={() => removeGpaEntry(entry.name)}
                  className="text-red-500 hover:underline text-sm"
                >
                  Remove
                </button>
              </li>
            ))}
            {gpaHistory.length === 0 && (
              <p className="text-gray-500 text-sm">No GPA history yet.</p>
            )}
          </ul>
        </div>

        {/* Right Side - Leaderboard */}
        <div className="bg-white shadow-md rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-[#008080] mb-3">Leaderboard</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Rank</th>
                <th className="text-left p-2">Email</th>
                <th className="text-left p-2">GPA</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((u, index) => (
                <tr key={u.email} className="border-b">
                  <td className="p-2">{index + 1}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.gpa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
