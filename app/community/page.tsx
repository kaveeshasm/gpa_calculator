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
  university?: string;
  faculty?: string;
  degree?: string;
  year?: string;
  gpaHistory?: GPAEntry[];
}

// University data
const universities = [
  { name: "University of Colombo", address: "'College House', 94, Cumaratunga Munidasa Mawatha, Colombo 03. Sri Lanka" },
  { name: "University of Peradeniya", address: "Peradeniya. 20400 Sri Lanka" },
  { name: "University of Sri Jayewardenepura", address: "Gangodawila, Nugegoda. Sri Lanka" },
  { name: "University of Kelaniya", address: "Kelaniya. 11600 Sri Lanka" },
  { name: "University of Moratuwa", address: "Katubedda, Moratuwa. Sri Lanka" },
  { name: "University of Jaffna", address: "P.O.Box 57, Thirunelvely, Jaffna. Sri Lanka" },
  { name: "University of Ruhuna", address: "Wellamadama, Matara. Sri Lanka" },
  { name: "The Open University of Sri Lanka", address: "Nawala, Nugegoda. Sri Lanka" },
  { name: "Eastern University, Sri Lanka", address: "Vantharumoolai, Chenkalady. 30350 Sri Lanka" },
  { name: "South Eastern University of Sri Lanka", address: "University Park, Oluvil. #32360 Sri Lanka" },
  { name: "Rajarata University of Sri Lanka", address: "Mihintale. Sri Lanka" },
  { name: "Sabaragamuwa University of Sri Lanka", address: "P.O Box 02, Belihuloya. 70140 Sri Lanka" },
  { name: "Wayamba University of Sri Lanka", address: "Kuliyapitiya. Sri Lanka" },
  { name: "Uva Wellassa University", address: "2nd Mile Post, Passara Road, Badulla. 90000 Sri Lanka" },
  { name: "University of the Visual & Performing Arts", address: "No 21, Albert Crescent, Colombo 07. Sri Lanka" },
  { name: "Gampaha Wickramarachchi University of Indigenous Medicine", address: "Kandy Road, Yakkala. Sri Lanka" },
  { name: "Institute of Technology University of Moratuwa", address: "University of Moratuwa, Katubedda, Moratuwa. Sri Lanka." },
  { name: "University of Vauniya, Sri Lanka", address: "Pampaimadu, Vavuniya, Sri Lanka" }
];

// Faculty data for Sabaragamuwa University (example)
const faculties: { [key: string]: string[] } = {
  "Sabaragamuwa University of Sri Lanka": [
    "Faculty of Agricultural Sciences",
    "Faculty of Applied Sciences",
    "Faculty of Geomatics",
    "Faculty of Management Studies",
    "Faculty of Medicine",
    "Faculty of Social Sciences & Languages",
    "Faculty of Technology",
    "Faculty of Computing"
  ]
};

// Degree programs for Faculty of Computing (example)
const degrees: { [key: string]: string[] } = {
  "Faculty of Computing": [
    "Computing and Information System",
    "Software Engineering",
    "Data Science"
  ]
};

export default function Community() {
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [gpaHistory, setGpaHistory] = useState<GPAEntry[]>([]);
  const [newGpaName, setNewGpaName] = useState("");
  const [currentGpa, setCurrentGpa] = useState(0);
  const router = useRouter();
  
  // Selection states for the modal
  const [showUniSelection, setShowUniSelection] = useState(false);
  const [selectedUniversity, setSelectedUniversity] = useState(user?.university || "");
  const [selectedFaculty, setSelectedFaculty] = useState(user?.faculty || "");
  const [selectedDegree, setSelectedDegree] = useState(user?.degree || "");
  const [selectedYear, setSelectedYear] = useState(user?.year || "");
  const [selectionStep, setSelectionStep] = useState(0);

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
        setUser({ ...userData, id: userDoc.id });
        setGpaHistory(userData.gpaHistory || []);
        
        // Set selection states from user data to pre-fill the modal
        setSelectedUniversity(userData.university || "");
        setSelectedFaculty(userData.faculty || "");
        setSelectedDegree(userData.degree || "");
        setSelectedYear(userData.year || "");

      } catch (error) {
        console.error("Error loading user:", error);
      }
    });

    return () => unsubscribeAuth();
  }, [router]);

  // Effect for real-time leaderboard updates
  useEffect(() => {
    if (!user?.university) {
        setLeaderboard([]); // Clear leaderboard if user is not in a community
        return;
    }

    const leaderboardQuery = query(
      collection(db, "users"), 
      where("university", "==", user.university),
      where("faculty", "==", user.faculty),
      where("degree", "==", user.degree),
      where("year", "==", user.year)
    );
    
    const unsubscribeLeaderboard = onSnapshot(leaderboardQuery, (snap) => {
      const users = snap.docs.map((doc) => ({ ...doc.data(), id: doc.id } as User));
      const sorted = users.sort((a, b) => b.gpa - a.gpa);
      setLeaderboard(sorted);
    });

    return () => unsubscribeLeaderboard();
  }, [user?.university, user?.faculty, user?.degree, user?.year]);


  const userRank = leaderboard.findIndex((u) => u.email === user?.email) + 1;

  const calculateFinalGPA = (list: GPAEntry[]) => {
    if (list.length === 0) return 0;
    const total = list.reduce((sum, entry) => sum + entry.gpa, 0);
    return parseFloat((total / list.length).toFixed(2));
  };

  const addGpaEntry = async () => {
    if (!newGpaName || currentGpa === 0 || !user?.id) {
      alert("Please enter a semester name and calculate a GPA.");
      return;
    }

    const updatedList = [...gpaHistory, { name: newGpaName, gpa: currentGpa }];
    const newFinalGPA = calculateFinalGPA(updatedList);

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        gpa: newFinalGPA,
        gpaHistory: updatedList,
      });

      setGpaHistory(updatedList);
      setUser({ ...user, gpa: newFinalGPA });
      setNewGpaName("");
      alert("GPA added successfully!");
    } catch (error) {
      console.error("❌ Firestore update failed:", error);
      alert("Failed to add GPA.");
    }
  };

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

      setGpaHistory(updatedList);
      setUser({ ...user, gpa: newFinalGPA });
    } catch (error) {
      console.error("❌ Failed to remove GPA entry:", error);
      alert("Failed to remove GPA entry.");
    }
  };

  const saveUserSelections = async () => {
    if (!user?.id) return;
    
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        university: selectedUniversity,
        faculty: selectedFaculty,
        degree: selectedDegree,
        year: selectedYear,
      });
      
      setUser({
        ...user,
        university: selectedUniversity,
        faculty: selectedFaculty,
        degree: selectedDegree,
        year: selectedYear,
      });
      
      setShowUniSelection(false);
      setSelectionStep(0);
      
      alert("Community settings updated!");
    } catch (error) {
      console.error("❌ Failed to save user selections:", error);
      alert("Failed to update community settings.");
    }
  };

  const handleLeaveCommunity = async () => {
    if (!user?.id || !window.confirm("Are you sure you want to leave this community?")) {
      return;
    }

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        university: "",
        faculty: "",
        degree: "",
        year: "",
      });
      
      setUser({ ...user, university: "", faculty: "", degree: "", year: "" });
      setSelectedUniversity("");
      setSelectedFaculty("");
      setSelectedDegree("");
      setSelectedYear("");
      setLeaderboard([]);
      
      alert("You have left the community.");
    } catch (error) {
      console.error("❌ Failed to leave community:", error);
      alert("Failed to leave community.");
    }
  };

  // --- Modal Rendering Logic ---
  const renderUniversitySelection = () => {
    const modalContent = () => {
      switch (selectionStep) {
        case 0: // University
          return (
            <>
              <h2 className="text-2xl font-bold text-[#008080] mb-6">Select Your University</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
                {universities.map((uni) => (
                  <div key={uni.name} onClick={() => { setSelectedUniversity(uni.name); setSelectionStep(1); }} className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border-teal-200">
                    <h3 className="font-semibold text-[#008080]">{uni.name}</h3>
                    <p className="text-xs text-gray-600 mt-1">{uni.address}</p>
                  </div>
                ))}
              </div>
            </>
          );
        case 1: // Faculty
          const facultyList = faculties[selectedUniversity] || [];
          return (
            <>
              <h2 className="text-2xl font-bold text-[#008080] mb-2">Select Your Faculty</h2>
              <p className="text-sm text-gray-600 mb-4">{selectedUniversity}</p>
              <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2">
                {facultyList.map((faculty) => (
                  <div key={faculty} onClick={() => { setSelectedFaculty(faculty); setSelectionStep(2); }} className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border-teal-200">
                    <h3 className="font-semibold text-[#008080]">{faculty}</h3>
                  </div>
                ))}
              </div>
            </>
          );
        case 2: // Degree
          const degreeList = degrees[selectedFaculty] || [];
          return (
            <>
              <h2 className="text-2xl font-bold text-[#008080] mb-2">Select Your Degree</h2>
              <p className="text-sm text-gray-600 mb-4">{selectedFaculty}</p>
              <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2">
                {degreeList.map((degree) => (
                  <div key={degree} onClick={() => { setSelectedDegree(degree); setSelectionStep(3); }} className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border-teal-200">
                    <h3 className="font-semibold text-[#008080]">{degree}</h3>
                  </div>
                ))}
              </div>
            </>
          );
        case 3: // Year
          const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
          return (
            <>
              <h2 className="text-2xl font-bold text-[#008080] mb-2">Select Your Academic Year</h2>
              <p className="text-sm text-gray-600 mb-4">{selectedDegree}</p>
              <div className="grid grid-cols-2 gap-4">
                {years.map((year) => (
                  <div key={year} onClick={() => { setSelectedYear(year); saveUserSelections(); }} className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border-teal-200 text-center">
                    <h3 className="font-semibold text-[#008080]">{year}</h3>
                  </div>
                ))}
              </div>
            </>
          );
        default: return null;
      }
    };

    return (
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {modalContent()}
        <div className="flex justify-between mt-6 pt-4 border-t">
          {selectionStep > 0 && <button onClick={() => setSelectionStep(selectionStep - 1)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">Back</button>}
          <button onClick={() => { setShowUniSelection(false); setSelectionStep(0); }} className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors ml-auto">Cancel</button>
        </div>
      </div>
    );
  };

  if (!user) return <div className="flex justify-center items-center min-h-screen"><p className="text-lg">Loading...</p></div>;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Community Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">Track your GPA and see how you rank among your peers.</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Welcome,</p>
              <p className="text-lg font-semibold text-[#008080]">{user.email}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: GPA Management */}
          <div className="lg:col-span-2 space-y-6">
            {/* GPA Calculator Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#008080] mb-4 border-b pb-2">GPA Calculator</h2>
              <GPACalculator onGpaCalculated={setCurrentGpa} />
              <div className="mt-6 space-y-3">
                <input
                  type="text"
                  placeholder="e.g., 1st Semester"
                  value={newGpaName}
                  onChange={(e) => setNewGpaName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
                <button onClick={addGpaEntry} className="w-full bg-[#008080] text-white py-3 rounded-lg hover:bg-[#006666] transition-colors font-semibold">
                  Add GPA to History
                </button>
              </div>
            </div>

            {/* GPA History Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#008080] mb-4 border-b pb-2">Your GPA History</h2>
              {gpaHistory.length > 0 ? (
                <ul className="space-y-2">
                  {gpaHistory.map((entry, idx) => (
                    <li key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">{entry.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg text-[#008080]">{entry.gpa.toFixed(2)}</span>
                        <button onClick={() => removeGpaEntry(entry.name)} className="text-red-500 hover:text-red-700 font-medium text-sm">Remove</button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-center py-4">No GPA history yet. Add your first semester!</p>
              )}
            </div>
          </div>

          {/* Right Column: Leaderboard & Community */}
          <div className="space-y-6">
            {/* Community Status Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#008080] mb-4 border-b pb-2">Your Community</h2>
              {user.university ? (
                <div>
                  <p className="text-sm text-gray-600 mb-1">University</p>
                  <p className="font-semibold mb-3">{user.university}</p>
                  <p className="text-sm text-gray-600 mb-1">Faculty</p>
                  <p className="font-semibold mb-3">{user.faculty}</p>
                  <p className="text-sm text-gray-600 mb-1">Degree</p>
                  <p className="font-semibold mb-3">{user.degree}</p>
                  <p className="text-sm text-gray-600 mb-1">Year</p>
                  <p className="font-semibold mb-4">{user.year}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowUniSelection(true)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium">Change</button>
                    <button onClick={handleLeaveCommunity} className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium">Leave</button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-gray-500 mb-4">You haven't joined a community yet.</p>
                  <button onClick={() => setShowUniSelection(true)} className="w-full bg-[#008080] text-white py-2 rounded-lg hover:bg-[#006666] transition-colors font-semibold">Join a Community</button>
                </div>
              )}
            </div>

            {/* Leaderboard Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              {user.university ? (
                <>
                  <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-xl font-bold text-[#008080]">Leaderboard</h2>
                    <span className="text-2xl font-bold text-teal-600">#{userRank}</span>
                  </div>
                  {leaderboard.length > 0 ? (
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-sm text-gray-600">
                          <th className="pb-2">Rank</th>
                          <th className="pb-2">Email</th>
                          <th className="pb-2 text-right">GPA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaderboard.map((u, index) => (
                          <tr key={u.id} className={`border-t ${u.email === user.email ? 'bg-teal-50 font-semibold' : ''}`}>
                            <td className="py-3">{index + 1}</td>
                            <td className="py-3">{u.email}</td>
                            <td className="py-3 text-right font-bold">{u.gpa.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Be the first in your community to add a GPA!</p>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-400 mb-4">Leaderboard</h2>
                  <p className="text-gray-500">Join a community to view its leaderboard.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal Overlay */}
      {showUniSelection && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          {renderUniversitySelection()}
        </div>
      )}
    </div>
  );
}