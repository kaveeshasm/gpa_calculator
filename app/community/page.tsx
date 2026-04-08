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
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "../../public/logo.png";
import Footer from "../Footer/page";


interface GradePoint {
  grade: string;
  point: number;
}

interface Subject {
  id: string;
  name: string;
  grade: string;
  credits: number;
}

interface Semester {
  subjects: Subject[];
  gpa: number;
}

interface SemesterData {
  [key: string]: Subject[];
}

interface GPAEntry {
  name: string;
  gpa: number;
  date: string;
  year?: number;
  semester?: number;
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
  gradePoints?: GradePoint[];
  semesterData?: SemesterData;
  numSemesters?: number;
  yearWeights?: number[];
}

// Default grade point values
const defaultGradePoints: GradePoint[] = [
  { grade: "A+", point: 4.0 },
  { grade: "A", point: 4.0 },
  { grade: "A-", point: 3.7 },
  { grade: "B+", point: 3.3 },
  { grade: "B", point: 3.0 },
  { grade: "B-", point: 2.7 },
  { grade: "C+", point: 2.3 },
  { grade: "C", point: 2.0 },
  { grade: "C-", point: 1.7 },
  { grade: "D+", point: 1.3 },
  { grade: "D", point: 1.0 },
  { grade: "E", point: 0.0 },
];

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
  { name: "University of Visual & Performing Arts", address: "No 21, Albert Crescent, Colombo 07. Sri Lanka" },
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
    "Faculty of Computing",
    "Faculty of Graduate Studies"
  ],
  "University of Colombo": [
    "University of Colombo School of Computing (UCSC)",
    "Sri Palee Campus (SPC)",
    "Faculty of Arts",
    "Faculty of Education",
    "Faculty of Graduate Studies",
    "Faculty of Indigenous Medicine",
    "Faculty of Law",
    "Faculty of Management & Finance",
    "Faculty of Medicine",
    "Faculty of Nursing", 
    "Faculty of Science", 
    "Faculty of Technology"
  ],
  "University of Moratuwa": [
    "Faculty of Architecture",
    "Faculty of Engineering",
    "Faculty of Information Technology",
    "Faculty of Business",
    "Faculty of Graduate Studies",
    "Faculty of Medicine"
  ],
  "University Of Ruhuna": [
    "Faculty of Agriculture",
    "Faculty of Allied Health Science",
    "Faculty of Engineering",
    "Faculty of Fisheries and Marine Sciences & Technology",
    "Faculty of Graduate Studies",
    "Faculty of Humanities and Social Sciences",
    "Faculty of Management and Finance",
    "Faculty of Medicine",
    "Faculty of Science",
    "Faculty of Technology"
  ],
  "University of Kelaniya": [
    "Faculty of Commerce & Management Studies",
    "Faculty of Computing and Technology",
    "Faculty of Graduate Studies",
    "Faculty of Humanities",
    "Faculty of Medicine",
    "Faculty of Science",
    "Faculty of Social Sciences"
  ],
  "University of Sri Jayewardenepura": [
    "Faculty of Humanities & Social Sciences",
    "Faculty of Management Studies & Commerce",
    "Faculty of Applied Sciences",
    "Faculty of Medical Sciences",
    "Faculty of Allied Health Science",
    "Faculty of Technology",
    "Faculty of Engineering",
    "Faculty of Computing",
    "Faculty of Urban and Aquatic Bioresources",
    "Faculty of Dental Sciences",
    "Faculty of Graduate Studies"
  ]
};

// Degree programs for faculties (example)
const degrees: { [key: string]: string[] } = {
  "Sabaragamuwa University of Sri Lanka:Faculty of Computing": [
    "Bachelor of Science Honours Computing and Information System",
    "Bachelor of Science Honours Information System",
    "Bachelor of Science Honours Software Engineering",
    "Bachelor of Science Honours Data Science"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Social Sciences & Languages": [
    "Bachelor of Arts Honours in Economics",
    "Bachelor of Arts Honours in Statistics",
    "Bachelor of Arts Honours in Information and Communication Technology (Offered in English Medium Only)",
    "Teaching English as a Second Language (ESL)",
    "Bachelor of Arts Honours in Geography",
    "Bachelor of Arts Honours in Sinhala",
    "Bachelor of Arts Honours in Tamil",
    "Bachelor of Arts Honours in English",
    "Bachelor of Arts Honours in German",
    "Bachelor of Arts Honours in Japanese",
    "Bachelor of Arts Honours in Chinese",
    "Bachelor of Arts Honours in Hindi",
    "Bachelor of Arts Honours in Translation Studies",
    "Bachelor of Arts Honours in Political Science",
    "Bachelor of Arts Honours in Sociology"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Applied Sciences": [
    "Bachelor of Science Honours Degree in Food Science and Technology",
    "Bachelor of Science (Applied Sciences) in Environmental Sciences and Natural Resource Management",
    "Bachelor of Science Honours Degree in Environmental Sciences and Natural Resource Management",
    "Bachelor of Science (Applied Sciences) in Physical Sciences",
    "Bachelor of Science Honours Degree in Applied Physics",
    "Bachelor of Science Honours Degree in Chemical Technology",
    "Bachelor of Science Honours Degree in Computer Science and Technology",
    "Bachelor of Science Honours Degree in Physical Education",
    "Bachelor of Science Honours Degree in Sport Sciences and Management"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Geomatics": [
    "Bachelor of Science Honours in Surveying Sciences in Surveying & Geodesy",
    "Bachelor of Science Honours in Surveying Sciences in Land Management",
    "Bachelor of Science Honours in Surveying Sciences in Hydrographic Surveying",
    "Bachelor of Science Honours in Surveying Sciences in Remote Sensing",
    "Bachelor of Science Honours in Surveying Sciences in Geographic Information System"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Management Studies": [
    "Bachelor of Science Honours in Financial Management", 
    "Bachelor of Science Honours in Banking & Insurance",
    "Bachelor of Science Honours in Business Management",
    "Bachelor of Science Honours in Tourism Management",  
    "Bachelor of Science Honours in Hospitality Management",  
    "Bachelor of Science Honours in EcoBusiness Management",
    "Bachelor of Science Honours in Marketing Management"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Technology": [
    "Bacholer of Biosystems Technology Honours degree",
    "Bacholer of Engineering Technology Honours degree"  
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Graduate Studies": [

  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Medicine": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)"
  ],
  "Sabaragamuwa University of Sri Lanka:Faculty of Agricultural Sciences": [

  ],
  "University of Colombo:University of Colombo School of Computing (UCSC)": [
    "Bachelor of Science Honours in Computer Science", 
    "Bachelor of Science Honours in Software Engineering", 
    "Bachelor of Science Honours in Information Systems" 
  ],
  "University Of Colombo:Faculty of Technology": [
    "Bachelor of Biosystems Technology Honours in Agriculture",
    "Bachelor of Biosystems Technology Honours in Environmental Technology",
    "Bachelor of Engineering Technology Honours in Instrumentation and Automation",
    "Bachelor of Information and Communication Technology Honours"
  ],
  "University of Colombo:Faculty of Science": [
    "Bachelor of Science in Applied Mathematics",
    "Bachelor of Science in Applied Statistics",
    "Bachelor of Science in Business and Environment",
    "Bachelor of Science in Chemistry",
    "Bachelor of Science in Computational Chemistry",
    "Bachelor of Science in Computational Mathematics",
    "Bachelor of Science in Data Science",
    "Bachelor of Science in Electronics & Information Technology",
    "Bachelor of Science in Engineering Physics",
    "Bachelor of Science in Finance & Insurance",
    "Bachelor of Science in Information Technology & Management",
    "Bachelor of Science in Mathematics",
    "Bachelor of Science in Nuclear Medical Science",
    "Bachelor of Science in Nuclear Technology",
    "Bachelor of Science in Physics",
    "Bachelor of Science in Plant Science",
    "Bachelor of Science in Science and Management",
    "Bachelor of Science in Biochemistry & Molecular Biology",
    "Bachelor of Science in Bioinformatics",
    "Bachelor of Science in Business and Environment",
    "Bachelor of Science in Chemistry",
    "Bachelor of Science in Computational Chemistry",
    "Bachelor of Science in Environmental Science",
    "Bachelor of Science in Horticulture and Sustainable Landscaping",
    "Bachelor of Science in Immunology & Integrative Molecular Biology",
    "Bachelor of Science in Molecular Biology and Biotechnology",
    "Bachelor of Science in Nuclear Medical Science",
    "Bachelor of Science in Nuclear Technology",
    "Bachelor of Science in Pharmacy",
    "Bachelor of Science in Plant Biotechnology",
    "Bachelor of Science in Plant Science",
    "Bachelor of Science in Science and Management",
    "Bachelor of Science in Zoology",
    "Bachelor of Science in Applied Statistics",
    "Bachelor of Science in Business and Environment",
    "Bachelor of Science in Computational Mathematics",
    "Bachelor of Science in Finance & Insurance",
    "Bachelor of Science in Industrial Statistics",
    "Bachelor of Science in Information Technology & Management",
    "Bachelor of Science in Mathematical Finance",
    "Bachelor of Science in Mathematics",
    "Bachelor of Science in Science and Management",
    "Bachelor of Science in Medical Imaging Technology"
  ],
  "University of Colombo:Faculty of Nursing": [
    "Bachelor of Science in Nursing"
  ],
  "University of Colombo:Faculty of Medicine": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    "Bachelor of Science in Physiotherapy"
  ],
  "University of Colombo:Faculty of Management & Finance": [
    "Bachelors of Business Administration Honours in Accounting",
    "Bachelors of Business Administration Honours in Business Economics",
    "Bachelors of Business Administration Honours in Finance",
    "Bachelors of Business Administration Honours in Human Resources Management",
    "Bachelors of Business Administration Honours in International Business",
    "Bachelors of Business Administration Honours",
    "Bachelors of Business Administration Honours in Marketing",
    "Bachelors of Business Administration Honours in Hospitality & Leisure Management"
  ],
  "University of Colombo:Faculty of Law": [
    "Bachelor of Laws"
  ],
  "University of Colombo:Faculty of Indigenous Medicine": [
    "Bachelor of Ayurveda Medicine and Surgery (BAMS)",
    "Bachelor of Unani Medicine and Surgery (BUMS)"
  ],
  "University of Colombo:Faculty of Education": [
    "Bachelor of Education (Special) Degree"
  ],
  "University of Colombo:Sri Palee Campus (SPC)": [
    
  ],
  "University of Colombo:Faculty of Art": [
    
  ],
  "University of Colombo:Faculty of Graduate Studies": [
    
  ],
  "University of Moratuwa:Faculty of Architecture": [
    "Honours Degree of Bachelor of Architecture",
    "Honours Degree of Bachelor of Landscape Architecture",
    "Honours Degree of Bachelor of Design",
    "Honours Degree of Bachelor of Science in Quantity Surveying",
    "Honours Degree of Bachelor of Science in Facilities Management",
    "Honours Degree of Bachelor of Science in Town & Country Planning"
  ],
  "University of Moratuwa:Faculty of Information Technology": [
    "Bachelor of Science Honours in Information Technology",
    "Bachelor of Science Honours in Information Technology and Management",
    "Bachelor of Science Honours in Artificial Intelligence"
  ],
  "University of Moratuwa:Faculty of Engineering": [
    "Bachelor of Science Honours in Engineering",
  ],
  "University of Moratuwa:Faculty of Business": [
    "Bachelor of Business Science Honours in Business Analytics",
    "Bachelor of Business Science Honours in Financial Service Management",
    "Bachelor of Business Science Honours in Business Process Management"
  ],
  "University of Moratuwa:Faculty of Medicine": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)"
  ],
  "University of Moratuwa:Faculty of Graduate Studies": [

  ],
  "University of Ruhuna:Faculty of Agriculture": [
    "Bachelor of the Science Honours in Agricultural Resource Management and Technology",
    "Bachelor of the Science Honours in Agribusiness Management",
    "Bachelor of the Science Honours in Green Technology "
  ],
  "University of Ruhuna:Faculty of Allied Health Science": [
    "Bachelor of Science Honours in Medical Laboratory Science",
    "Bachelor of Science Honours in Nursing",
    "Bachelor of Pharmacy Honours"
  ],
  "University of Ruhuna:Faculty of Engineering": [

  ],
  "University of Ruhuna:Faculty of Fisheries and Marine Sciences & Technology": [
    "Bachelor of the Science Honours in Fisheries and Marine Sciences",
    "Bachelor of the Science Honours in Marine and Freshwater Sciences"
  ],
  "University of Ruhuna:Faculty of Graduate Studies": [

  ],
  "University of Ruhuna:Faculty of Humanities and Social Sciences": [
    "Bachelor of Arts Honours in Economics",
    "Bachelor of Arts Honours in Social Statistics",
    "Bachelor of Arts Honours in English",
    "Bachelor of Arts English and Linguistics",
    "Bachelor of Arts Honours",
    "Bachelor of Arts Honours in Geography",
    "Bachelor of Arts Honours in History",
    "Bachelor of Arts Honours in Archaeology",
    "Bachelor of Arts Honours in Information Technology",
    "Bachelor of Arts Honours in Buddhist Studies in Buddhist Culture",
    "Bachelor of Arts Honours in Buddhist Studies in Buddhist Philosophy",
    "Bachelor of Arts Honours in Pali",
    "Bachelor of Arts Honours in Political Science",
    "Bachelor of Arts Honours in Sinhala",
    "Bachelor of Arts Honours in Sociology"
  ],
  "University of Ruhuna:Faculty of Management and Finance": [
    "Bachelor of Business Administration Honours in Accounting",
    "Bachelor of Business Administration Honours in Business Management",
    "Bachelor of Business Administration Honours in Finance",
    "Bachelor of Business Administration Honours in Entrepreneurship",
    "Bachelor of Business Administration Honours in Human Resources Management",
    "Bachelor of Business Administration Honours in Marketing Management"
  ],
  "University of Ruhuna:Faculty of Medicine": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)"
  ],
  "University of Ruhuna:Faculty of Science": [

  ],
  "University of Ruhuna:Faculty of Technology": [
    "Bachelor Of Engineering Technology Honours",
    "Bachelor Of Information & Communication Technology Honours", 
    "Bachelor Of Biosystem Technology Honours"
  ],
  "University of Kelaniya:Faculty of Commerce & Management Studies": [
    "Bachelor of Business Management Honours in Accountancy",
    "Bachelor  of Business Management  Honours in Auditing and Forensic Accounting",
    "Bachelor of Business Management Honours in Accounting Information Systems",
    "Bachelor  of Commerce Honours Degree",
    "Bachelor  of Commerce Honours in Business Technology",  
    "Bachelor  of Commerce Honours in Entrepreneurship",
    "Bachelor  of Commerce Honours in Financial  Management",
    "Bachelor of Business Management Honours in Insurance and Finance",
    "Bachelor  of Business Management Honours in Financial Engineering",
    "Bachelor  of Business Management Honours in Insurance",
    "Bachelor  of Business Management Honours in Banking",
    "Bachelor of Business Management Honours in Human Resource",
    "Bachelor of Business Management Honours in Marketing",
    "Bachelor of Business Management Honours in Digital Marketing"
  ],
  "University of Kelaniya:Faculty of Computing and Technology": [
    "Bachelor of Information and Communication Technology Honours",
    "Bachelor of Engineering Technology Honours",
    "Bachelor of Science Honours in Computer Science",
    "Bachelor of Biosystems Technology Honours"
  ],
  "University of Kelaniya:Faculty of Graduate Studies": [
    
  ],
  "University of Kelaniya:Faculty of Humanities": [
    "Bachelor of Arts degree in Drama & Theatre",
    "Bachelor of Arts Honours Degree in Image Arts",
    "Bachelor of Arts Honours Degree in Drama & Theatre",
    "Bachelor of Arts Honours Degree in Film and Television Studies",
    "Bachelor of Arts Honours Degree in English",
    "Bachelor of Arts Honours Degree in TESL",
    "Bachelor of Arts Degree in Visual Arts & Design",
    "Bachelor of Arts Honours Degree in Performing Arts - (Dance)",
    "Bachelor of Arts Honours Degree in Performing Arts - (Music)",
    "Bachelor of Arts Honours Degree in Visual Arts",
    "Bachelor of Arts Honours Degree in Hindi Studies",
    "Bachelor of Arts Degree in Translation Methods",
    "Bachelor of Arts Degree in Tamil as a Second Language",
    "Bachelor of Arts Honours Degree in Linguistics",
    "Bachelor of Arts Honours Degree in Translation Studies",
    "Bachelor of Arts Honours Degree in Chinese",
    "Bachelor of Arts Honours Degree in French",
    "Bachelor of Arts Honours Degree in German",
    "Bachelor of Arts Honours Degree in Japanese",
    "Bachelor of Arts Honours Degree in Korean",
    "Bachelor of Arts Honours Degree in Russian",
    "Bachelor of Arts Honours Degree in Pāli",
    "Bachelor of Arts Honours Degree in Buddhist Philosophy",
    "Bachelor of Arts Honours Degree in Buddhist Culture",
    "Bachelor of Arts Honours Degree in Buddhist Psychology",
    "Bachelor of Arts Honours Degree in Sanskrit",
    "Bachelor of Arts Honours Degree in Vāstuvidyā",
    "Bachelor of Arts Honours Degree in Sinhala",
    "Bachelor of Arts Honours Degree in Literary Criticism",
    "Bachelor of Arts Honours Degree in Western Classical Culture",
    "Bachelor of Arts Honours Degree in Christian Culture"
  ],
  "University of Kelaniya:Faculty of Medicine": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    "Bachelor of the Science Honours in Speech and Hearing Sciences",
    "Bachelor of the Science Honours in Occupational Therapy"
  ],
  "University of Kelaniya:Faculty of Science": [
    "Bachelor Of Science Honours",
    "Bachelor Of Science Honours in Environmental Conservation and Managemnet",
    "Bachelor Of Science Honours in Information Technology",
    "Bachelor Of Science in Physics And Electronics",
    "Bachelor Of Science Honours in Applied Chemistry",
    "Bachelor Of Science Honours in Electronics And Computer Science",
    "Bachelor Of Science Honours in Management AND Information Technology",
    "Bachelor Of Science Honours in Software Engineering",
    "Bachelor Of Science Honours in Sports Science",
  ],
  "University of Kelaniya:Faculty of Social Sciences": [
    
  ],
  "University of Sri Jayewardenepura:Faculty of Humanities & Social Sciences": [
    "Bachelor Of Arts Honours in Anthropology",
    "Bachelor Of Arts Honours in Criminology And Criminal Justice",
    "Bachelor Of Arts Honours in Economics",
    "Bachelor Of Arts Honours in English",
    "Bachelor Of Arts Honours in Teachning English as a Second Language",
    "Bachelor Of Arts Honours in Geography",
    "Bachelor Of Arts Honours in Geo-Spatial Technologies",
    "Bachelor Of Arts Honours in History",
    "Bachelor Of Arts Honours in Archaeology",
    "Bachelor Of Arts Honours in Information Communication Technology",
    "Bachelor Of Arts Honours in Sanskrit",
    "Bachelor Of Arts Honours in Hindi",
    "Bachelor Of Arts Honours in Dance and Cultural Studies",
    "Bachelor Of Arts Honours in Music",
    "Bachelor Of Arts Honours in Creative Music Technology and Production",
    "Bachelor Of Arts Honours in Pali",
    "Bachelor Of Arts Honours in Buddhist Civilization",
    "Bachelor Of Arts Honours in Buddhist Philosophy",
    "Bachelor Of Arts Honours in Buddhist Heritage and Tourism",
    "Bachelor Of Arts Honours in Philosophy",
    "Bachelor Of Arts Honours in Psychology",
    "Bachelor Of Arts Honours in Political Science",
    "Bachelor Of Arts Honours in Sinhala",
    "Bachelor Of Arts Honours in Mass Communication",
    "Bachelor Of Arts Honours in Social Statistics",
    "Bachelor Of Arts Honours in Business Statistics",
    "Bachelor Of Arts Honours in Information Technology",
    "Bachelor Of Arts Honours in Sociology",
    "Bachelor Of Arts Honours in Social Work"
  ],
  "University of Sri Jayewardenepura:Faculty of Management Studies and Commerce": [
    "Bachelor Of Science Honours in Accounting",
    "Bachelor Of Science Honours in Business Administration",
    "Bachelor Of Science Honours in Business Administration(Business Economics)",
    "Bachelor of Commerce Honours",
    "Bachelor Of Science Honours in Operations and Technology Management",
    "Bachelor Of Science Honours in Entrepreneurship",
    "Bachelor Of Science Honours in Estate Management and Valuation",
    "Bachelor Of Science Honours in Finance",
    "Bachelor Of Science Honours in Human Resource Management",
    "Bachelor Of Science Honours in Business Information Systems",
    "Bachelor Of Science Honours in Marketing Management",
    "Bachelor Of Science Honours in Management (Public)"
  ],
  "University of Sri Jayewardenepura:Faculty of Applied Sciences": [
    "Bachelor of Science",
    "Bachelor of Science in ICT",
    "Bachelor of Science Honours in Chemistry",
    "Bachelor of Science Honours in Plant Biotechnology",
    "Bachelor of Science Honours in Microbiology",
    "Bachelor of Science Honours in Plant Biology",
    "Bachelor of Science Honours in Zoology",
    "Bachelor of Science Honours in Aquatic Resource Management",
    "Bachelor of Science Honours in Environmental Management & Forestry",
    "Bachelor of Science Honours in Mathematics",
    "Bachelor of Science Honours in Applied Mathematics",
    "Bachelor of Science Honours in Physics",
    "Bachelor of Science Honours in Statistics",
    "Bachelor of Science Honours in Computer Science",
    "Bachelor of Science Honours in Biology",
    "Bachelor of Science Honours in Industrial Chemistry",
    "Bachelor of Science Honours in Polymer Science and Technology",
    "Bachelor of Science Honours in Genetics and Molecular Biology",
    "Bachelor of Science Honours in Food Science and Technology",
    "Bachelor of Science Honours in Sport Science and Management",
    "Bachelor of Science Honours in Polymer Science and Industrial Management",
    "Bachelor of Science Honours in Applied Sciences"
  ],
  "University of Sri Jayewardenepura:Faculty of Medical Sciences": [
    "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    "Bachelor of Science Honours in Human Biology",
  ],
  "University of Sri Jayewardenepura:Faculty of Allied Health Science": [
    "Bachelor of Science Honours in Nursing and Midwifery",
    "Bachelor of Pharmacy Honours",
    "Bachelor of Science Honours in Medical Laboratory Sciences",
    "Bachelor of Science Honours in Optometry"
  ],
  "University of Sri Jayewardenepura:Faculty of Technology": [
    "Bachelor of Biosystems Technology Honours",
    "Bachelor of Information and Communication Technology Honours",
    "Bachelor of Engineering Technology Honours"
  ],
  "University of Sri Jayewardenepura:Faculty of Engineering": [
    "Bachelor of Science Honours in Engineering"
  ],
  "University of Sri Jayewardenepura:Faculty of Computing": [
    "Bachelor of Computing Honours in Computer Science",
    "Bachelor of Computing Honours in Software Engineering",
    "Bachelor of Computing Honours in Information Systems"
  ],
  "University of Sri Jayewardenepura:Faculty of Urban and Aquatic Bioresources": [
    "Bachelor of Science Honours in Aquatic Bioresources",
    "Bachelor of Science Honours in Urban Bioresources"
  ],
  "University of Sri Jayewardenepura:Faculty of Dental Sciences": [
    "Bachelor of Dental Sciences"
  ],
  "University of Sri Jayewardenepura:Faculty of Graduate Studies": [
    
  ],
};
export default function Community() {
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [gpaHistory, setGpaHistory] = useState<GPAEntry[]>([]);
  const [newGpaName, setNewGpaName] = useState("");
  const [currentGpa, setCurrentGpa] = useState(0);
  const [gpaCalculated, setGpaCalculated] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  
  // Selection states for the modal
  const [showUniSelection, setShowUniSelection] = useState(false);
  const [selectedUniversity, setSelectedUniversity] = useState(user?.university || "");
  const [selectedFaculty, setSelectedFaculty] = useState(user?.faculty || "");
  const [selectedDegree, setSelectedDegree] = useState(user?.degree || "");
  const [selectedYear, setSelectedYear] = useState(user?.year || "");
  const [selectionStep, setSelectionStep] = useState(0);

  // GPA Calculator states
  const [gradePoints, setGradePoints] = useState<GradePoint[]>(defaultGradePoints);
  const [editGradePoints, setEditGradePoints] = useState(false);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("1");
  const [selectedSemester, setSelectedSemester] = useState("1");
  const [semesterData, setSemesterData] = useState<SemesterData>({});
  const [showAddData, setShowAddData] = useState(false);
  const [showSemesterData, setShowSemesterData] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", grade: "A", credits: 3 });
  const [editingSubject, setEditingSubject] = useState<string | null>(null);
  
  // GPA Formula states
  const [showGpaFormula, setShowGpaFormula] = useState(false);
  const [numSemesters, setNumSemesters] = useState(4);
  const [yearWeights, setYearWeights] = useState([1, 1, 1, 1]);
  const [showCalculationDetails, setShowCalculationDetails] = useState(false);
  const [yearAverages, setYearAverages] = useState<number[]>([]);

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
          console.error("❌ No user found in store.");
          return;
        }

        const userDoc = snapshot.docs[0];
        const userData = userDoc.data() as User;
        setUser({ ...userData, id: userDoc.id });
        
        // Sort GPA history by year and semester
        if (userData.gpaHistory && userData.gpaHistory.length > 0) {
          const sortedHistory = sortGpaHistory(userData.gpaHistory);
          setGpaHistory(sortedHistory);
        }
        
        // Set selection states from user data to pre-fill the modal
        setSelectedUniversity(userData.university || "");
        setSelectedFaculty(userData.faculty || "");
        setSelectedDegree(userData.degree || "");
        setSelectedYear(userData.year || "");
        
        // Load user's grade points or use defaults
        if (userData.gradePoints && userData.gradePoints.length > 0) {
          setGradePoints(userData.gradePoints);
        }
        
        // Load semester data
        if (userData.semesterData) {
          setSemesterData(userData.semesterData);
        }
        
        // Load GPA formula settings
        if (userData.numSemesters) {
          setNumSemesters(userData.numSemesters);
        }
        
        if (userData.yearWeights) {
          setYearWeights(userData.yearWeights);
        }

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

  // Helper function to sort GPA history by year and semester
  const sortGpaHistory = (history: GPAEntry[]) => {
    return history.sort((a, b) => {
      // Extract year and semester from the name
      const aMatch = a.name.match(/Year (\d+), Semester (\d+)/);
      const bMatch = b.name.match(/Year (\d+), Semester (\d+)/);
      
      if (aMatch && bMatch) {
        const aYear = parseInt(aMatch[1]);
        const aSemester = parseInt(aMatch[2]);
        const bYear = parseInt(bMatch[1]);
        const bSemester = parseInt(bMatch[2]);
        
        // First sort by year, then by semester
        if (aYear !== bYear) {
          return aYear - bYear;
        }
        return aSemester - bSemester;
      }
      
      // If the pattern doesn't match, sort by name
      return a.name.localeCompare(b.name);
    });
  };

  // Updated calculateFinalGPA function with weighted calculation
  const calculateFinalGPA = (list: GPAEntry[], numSemesters: number, weights: number[]) => {
    if (list.length === 0) return 0;
    
    // Sort the list to ensure correct order
    const sortedList = sortGpaHistory(list);
    
    // Group GPAs by year
    const yearGroups: { [key: number]: number[] } = {};
    
    sortedList.forEach(entry => {
      const match = entry.name.match(/Year (\d+), Semester (\d+)/);
      if (match) {
        const year = parseInt(match[1]);
        if (!yearGroups[year]) {
          yearGroups[year] = [];
        }
        yearGroups[year].push(entry.gpa);
      }
    });
    
    // Calculate year averages
    const yearAvgs = [];
    
    for (let y = 1; y <= numSemesters; y++) {
      if (yearGroups[y] && yearGroups[y].length > 0) {
        const sum = yearGroups[y].reduce((acc, gpa) => acc + gpa, 0);
        yearAvgs.push(sum / yearGroups[y].length);
      } else {
        yearAvgs.push(0);
      }
    }
    
    // Store year averages for display
    setYearAverages(yearAvgs);
    
    // Calculate weighted final GPA
    let num = 0;
    let denom = 0;
    
    for (let i = 0; i < numSemesters; i++) {
      if (yearAvgs[i] !== undefined && yearAvgs[i] > 0) {
        num += yearAvgs[i] * (weights[i] || 1);
        denom += weights[i] || 1;
      }
    }
    
    return denom > 0 ? parseFloat((num / denom).toFixed(2)) : 0;
  };

  const calculateGPA = (subjects: Subject[]) => {
    if (subjects.length === 0) return 0;
    
    let totalPoints = 0;
    let totalCredits = 0;
    
    subjects.forEach(subject => {
      const gradePoint = gradePoints.find(gp => gp.grade === subject.grade);
      if (gradePoint) {
        totalPoints += gradePoint.point * subject.credits;
        totalCredits += subject.credits;
      }
    });
    
    return totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;
  };

  const handleGpaCalculated = (gpa: number) => {
    setCurrentGpa(gpa);
    setGpaCalculated(true);
    setError("");
  };

  const addGpaEntry = async () => {
    // Clear previous messages
    setError("");
    setSuccess("");
    
    // Validate inputs
    if (!newGpaName.trim()) {
      setError("Please enter a semester name.");
      return;
    }
    
    if (!gpaCalculated || currentGpa === 0) {
      setError("Please calculate your GPA first using the calculator above.");
      return;
    }
    
    if (!user?.id) {
      setError("User information not available. Please refresh the page.");
      return;
    }

    // Create date string for the entry
    const date = new Date().toLocaleDateString();

    const updatedList = [...gpaHistory, { name: newGpaName, gpa: currentGpa, date }];
    // Sort the updated list
    const sortedList = sortGpaHistory(updatedList);
    const newFinalGPA = calculateFinalGPA(sortedList, numSemesters, yearWeights);

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        gpa: newFinalGPA,
        gpaHistory: sortedList,
      });

      setGpaHistory(sortedList);
      setUser({ ...user, gpa: newFinalGPA });
      setNewGpaName("");
      setCurrentGpa(0);
      setGpaCalculated(false);
      setSuccess("GPA added successfully!");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ store update failed:", error);
      setError("Failed to add GPA. Please try again.");
    }
  };

  const removeGpaEntry = async (name: string) => {
    if (!user?.id) return;
    
    // Clear previous messages
    setError("");
    setSuccess("");
    
    const updatedList = gpaHistory.filter((entry) => entry.name !== name);
    const newFinalGPA = calculateFinalGPA(updatedList, numSemesters, yearWeights);

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        gpa: newFinalGPA,
        gpaHistory: updatedList,
      });

      setGpaHistory(updatedList);
      setUser({ ...user, gpa: newFinalGPA });
      setSuccess("GPA entry removed successfully!");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to remove GPA entry:", error);
      setError("Failed to remove GPA entry. Please try again.");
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
      
      setSuccess("Community settings updated!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to save user selections:", error);
      setError("Failed to update community settings. Please try again.");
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
      
      setSuccess("You have left the community.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to leave community:", error);
      setError("Failed to leave community. Please try again.");
    }
  };

  // GPA Formula functions
  const saveGpaFormula = async () => {
    if (!user?.id) return;
    
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        numSemesters,
        yearWeights,
      });
      
      setUser({
        ...user,
        numSemesters,
        yearWeights,
      });

      const newFinalGPA = calculateFinalGPA(gpaHistory, numSemesters, yearWeights);
      await updateDoc(userRef, { gpa: newFinalGPA });
      setUser({ ...user, gpa: newFinalGPA });
      
      setSuccess("GPA formula settings saved!");
      setShowGpaFormula(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to save GPA formula:", error);
      setError("Failed to save GPA formula. Please try again.");
    }
  };

  const resetGpaFormula = () => {
    setNumSemesters(4);
    setYearWeights([1, 1, 1, 1]);
  };

  const updateYearWeight = (index: number, value: number) => {
    const updated = [...yearWeights];
    updated[index] = value;
    setYearWeights(updated);
  };

  const recalculateFinalGPA = async () => {
    if (!user?.id) return;
    
    // Recalculate the final GPA with current weights
    const newFinalGPA = calculateFinalGPA(gpaHistory, numSemesters, yearWeights);
    
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, { gpa: newFinalGPA });
      
      setUser({ ...user, gpa: newFinalGPA });
      setSuccess("GPA recalculated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to recalculate GPA:", error);
      setError("Failed to recalculate GPA. Please try again.");
    }
  };

  // Grade points functions
  const saveGradePoints = async () => {
    if (!user?.id) return;
    
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, { gradePoints });
      
      setSuccess("Grade points updated successfully!");
      setEditGradePoints(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to update grade points:", error);
      setError("Failed to update grade points. Please try again.");
    }
  };

  const resetGradePoints = () => {
    setGradePoints([...defaultGradePoints]);
  };

  const updateGradePoint = (index: number, field: 'grade' | 'point', value: string | number) => {
    const updated = [...gradePoints];
    if (field === 'grade') {
      updated[index].grade = value as string;
    } else {
      updated[index].point = Number(value);
    }
    setGradePoints(updated);
  };

  // Semester data functions
  const getSemesterKey = () => {
    return `year${selectedAcademicYear}sem${selectedSemester}`;
  };

  const getCurrentSemesterData = () => {
    const key = getSemesterKey();
    return semesterData[key] || [];
  };

  const addSubject = () => {
    if (!newSubject.name.trim()) {
      setError("Please enter a subject name.");
      return;
    }
    
    const key = getSemesterKey();
    const currentData = getCurrentSemesterData();
    const newSubjectWithId = {
      ...newSubject,
      id: Date.now().toString()
    };
    
    setSemesterData({
      ...semesterData,
      [key]: [...currentData, newSubjectWithId]
    });
    
    setNewSubject({ name: "", grade: "A", credits: 3 });
    setSuccess("Subject added successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const updateSubject = (id: string, field: 'name' | 'grade' | 'credits', value: string | number) => {
    const key = getSemesterKey();
    const currentData = getCurrentSemesterData();
    const updatedData = currentData.map(subject => {
      if (subject.id === id) {
        return { ...subject, [field]: field === 'credits' ? Number(value) : value };
      }
      return subject;
    });
    
    setSemesterData({
      ...semesterData,
      [key]: updatedData
    });
  };

  const deleteSubject = (id: string) => {
    const key = getSemesterKey();
    const currentData = getCurrentSemesterData();
    const updatedData = currentData.filter(subject => subject.id !== id);
    
    setSemesterData({
      ...semesterData,
      [key]: updatedData
    });
  };

  const saveSemesterData = async () => {
    if (!user?.id) return;
    
    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, { semesterData });
      
      setSuccess("Semester data saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ Failed to save semester data:", error);
      setError("Failed to save semester data. Please try again.");
    }
  };

  const calculateSemesterGPA = () => {
    const subjects = getCurrentSemesterData();
    return calculateGPA(subjects);
  };

  // Function to calculate and set the current GPA
  const calculateAndSetGPA = () => {
    const gpa = calculateSemesterGPA();
    handleGpaCalculated(gpa);
  };

  // Function to save semester data and add GPA to history
  const saveSemesterDataAndAddToHistory = async () => {
    if (!user?.id) return;
    
    // Calculate the GPA for the current semester
    const gpa = calculateSemesterGPA();
    
    if (gpa === 0) {
      setError("Cannot add GPA: No subjects or calculated GPA is 0.");
      return;
    }
    
    // Create a name for the GPA entry using year and semester
    const gpaEntryName = `Year ${selectedAcademicYear}, Semester ${selectedSemester}`;
    
    // Create date string for the entry
    const date = new Date().toLocaleDateString();

    // Check if an entry for this semester already exists
    const existingEntryIndex = gpaHistory.findIndex(
      entry => entry.name === gpaEntryName
    );
    
    let updatedList: GPAEntry[];
    
    if (existingEntryIndex !== -1) {
      // Update the existing entry
      updatedList = [...gpaHistory];
      updatedList[existingEntryIndex] = {
        ...updatedList[existingEntryIndex],
        gpa: gpa,
        date: date
      };
      setSuccess("GPA updated successfully!");
    } else {
      // Add a new entry
      updatedList = [...gpaHistory, { name: gpaEntryName, gpa, date }];
      setSuccess("GPA added successfully!");
    }
    
    // Sort the updated list
    const sortedList = sortGpaHistory(updatedList);
    const newFinalGPA = calculateFinalGPA(sortedList, numSemesters, yearWeights);

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        semesterData,
        gpa: newFinalGPA,
        gpaHistory: sortedList,
      });

      setGpaHistory(sortedList);
      setUser({ ...user, gpa: newFinalGPA });
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("❌ store update failed:", error);
      setError("Failed to add/update GPA. Please try again.");
    }
  };
  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log('User signed out');
      router.push('/'); // Redirect to login after sign out
    } catch (error) {
      console.error('Sign out error:', error);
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
          const degreeKey = `${selectedUniversity}:${selectedFaculty}`;
          const degreeList = degrees[degreeKey] || [];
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
          const years = ["2019/2020", "2020/2021", "2021/2022", "2022/2023", "2023/2024", "2024/2025"];
          return (
            <>
              <h2 className="text-2xl font-bold text-[#008080] mb-2">Select Your Academic Year</h2>
              <p className="text-sm text-gray-600 mb-4">{selectedDegree}</p>
              <div className="grid grid-cols-2 gap-4">
                {years.map((year) => (
                  <div key={year} onClick={() => {setSelectedYear(year); setSelectionStep(4); saveUserSelections(); }} className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer transition-colors border-teal-200 text-center">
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
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div>
                <img src={Logo.src} alt="Logo" className="w-[3.5rem] h-[3.5rem] lg:w-[7rem] lg:h-[7rem] mr-[1rem]" />
              </div>
              <div>
              <h1 className="text-[0.7rem] lg:text-3xl font-bold font-[bebasNeue] text-gray-900">Community Dashboard</h1>
              <p className="text-[0.5rem] mt-1 lg:text-sm text-gray-600">Track your GPA and see how you rank among your peers.</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[0.5rem] lg:text-lg font-semibold text-[#008080]">{user.email}</p>
              <Link href="/login">
                <button className="px-1 py-0.5 bg-[#008080] lg:px-4 lg:py-2 rounded-lg text-white cursor-pointer hover:scale-105">Logout</button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Success/Error Messages */}
      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        </div>
      )}
      
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: GPA Management */}
          <div className="lg:col-span-2 space-y-6">
            {/* Grade Points Card */}
            <div className="bg-white shadow-lg rounded-xl p-6 border-4 border-solid border-[#DAA520]">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-[#008080]">Grade Point Values</h2>
                <button 
                  onClick={() => setEditGradePoints(!editGradePoints)} 
                  className="px-4 py-2 bg-[#008080] text-white rounded-lg hover:bg-[#006666] transition-colors text-sm font-medium cursor-pointer"
                >
                  {editGradePoints ? "Cancel" : "Edit"}
                </button>
              </div>
              
              {editGradePoints ? (
                <div>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="font-semibold text-gray-700">Grade</div>
                    <div className="font-semibold text-gray-700">Point Value</div>
                  </div>
                  {gradePoints.map((gp, index) => (
                    <div key={index} className="grid grid-cols-2 gap-2 mb-2">
                      <input
                        type="text"
                        value={gp.grade}
                        onChange={(e) => updateGradePoint(index, 'grade', e.target.value)}
                        className="p-2 border border-gray-300 rounded text-black"
                      />
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="4"
                        value={gp.point}
                        onChange={(e) => updateGradePoint(index, 'point', e.target.value)}
                        className="p-2 border border-gray-300 rounded text-black"
                      />
                    </div>
                  ))}
                  <div className="flex gap-2 mt-4">
                    <button 
                      onClick={saveGradePoints} 
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                    <button 
                      onClick={resetGradePoints} 
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors cursor-pointer"
                    >
                      Reset to Default
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {gradePoints.map((gp, index) => (
                    <div key={index} className="flex justify-between p-2 border-b text-black">
                      <span className="font-medium text-black">{gp.grade}</span>
                      <span>{gp.point}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* GPA Calculator Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#008080] mb-4 border-b pb-2">GPA Calculator</h2>
              
              {/* Year/Semester Selection */}
              <div className="mb-4">
                <button 
                  onClick={() => setShowAddData(!showAddData)} 
                  className="w-full bg-[#008080] text-white py-2 rounded-lg hover:bg-[#006666] transition-colors font-semibold cursor-pointer"
                >
                  Add Data
                </button>
                
                {showAddData && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                        <select 
                          value={selectedAcademicYear} 
                          onChange={(e) => setSelectedAcademicYear(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded text-black"
                        >
                          {[1, 2, 3, 4, 5].map(year => (
                            <option key={year} value={year}>Year {year}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                        <select 
                          value={selectedSemester} 
                          onChange={(e) => setSelectedSemester(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded text-black"
                        >
                          <option value="1">Semester 1</option>
                          <option value="2">Semester 2</option>
                        </select>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setShowSemesterData(!showSemesterData)} 
                      className="w-full bg-[#008080] text-white py-2 rounded-lg hover:bg-teal-700 transition-colors font-semibold cursor-pointer"
                    >
                      View Added Data
                    </button>
                  </div>
                )}
              </div>
              
              {/* Semester Data Table */}
              {showSemesterData && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2 text-black">Year {selectedAcademicYear}, Semester {selectedSemester}</h3>
                  
                  <div className="mb-4">
                    <div className="grid grid-cols-4 gap-2 mb-2 text-black">
                      <div className="font-semibold text-black">Subject Name</div>
                      <div className="font-semibold text-black">Grade</div>
                      <div className="font-semibold text-black">Credits</div>
                      <div className="font-semibold text-black">Actions</div>
                    </div>
                    
                    {getCurrentSemesterData().map(subject => (
                      <div key={subject.id} className="grid grid-cols-4 gap-2 mb-2">
                        {editingSubject === subject.id ? (
                          <>
                            <input
                              type="text"
                              value={subject.name}
                              onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                              className="p-1 border border-gray-300 rounded text-black"
                            />
                            <select
                              value={subject.grade}
                              onChange={(e) => updateSubject(subject.id, 'grade', e.target.value)}
                              className="p-1 border border-gray-300 rounded text-black"
                            >
                              {gradePoints.map(gp => (
                                <option key={gp.grade} value={gp.grade}>{gp.grade}</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="1"
                              max="10"
                              value={subject.credits}
                              onChange={(e) => updateSubject(subject.id, 'credits', e.target.value)}
                              className="p-1 border border-gray-300 rounded text-black"
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={() => setEditingSubject(null)}
                                className="px-2 py-1 bg-green-600 text-white rounded text-xs cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => deleteSubject(subject.id)}
                                className="px-2 py-1 bg-red-600 text-white rounded text-xs cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="p-1 text-black">{subject.name}</div>
                            <div className="p-1 text-black">{subject.grade}</div>
                            <div className="p-1 text-black">{subject.credits}</div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => setEditingSubject(subject.id)}
                                className="px-2 py-1 bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors rounded text-xs cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteSubject(subject.id)}
                                className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 transition-colors rounded text-xs cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    
                    {/* Add new subject form */}
                    <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Subject name"
                        value={newSubject.name}
                        onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                        className="p-1 border border-gray-300 rounded text-black"
                      />
                      <select
                        value={newSubject.grade}
                        onChange={(e) => setNewSubject({...newSubject, grade: e.target.value})}
                        className="p-1 border border-gray-300 rounded text-black"
                      >
                        {gradePoints.map(gp => (
                          <option key={gp.grade} value={gp.grade}>{gp.grade}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={newSubject.credits}
                        onChange={(e) => setNewSubject({...newSubject, credits: Number(e.target.value)})}
                        className="p-1 border border-gray-300 rounded text-black"
                      />
                      <button
                        onClick={addSubject}
                        className="px-2 py-1 bg-[#DAA520] text-white rounded text-xs cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mb-2">
                    <div className="font-semibold text-black">Calculated GPA: {calculateSemesterGPA().toFixed(2)}</div>
                    <div className="flex gap-2">
                      <button 
                        onClick={calculateAndSetGPA} 
                        className="px-4 py-2 rounded-lg bg-[#008080] text-white hover:bg-teal-700 transition-colors cursor-pointer"
                      >
                        Calculate GPA
                      </button>
                      <button 
                        onClick={saveSemesterDataAndAddToHistory}
                        className="px-4 py-2 bg-[#008080] text-white hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
                      >
                        Save Semester Data
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Display Calculated GPA */}
              {gpaCalculated && (
                <div className="mt-4 p-4 bg-teal-50 rounded-lg border border-teal-200">
                  <p className="text-center text-lg font-semibold text-[#008080]">
                    Calculated GPA: <span className="text-2xl">{currentGpa.toFixed(2)}</span>
                  </p>
                </div>
              )}
            </div>

            {/* GPA History Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#008080] mb-4 border-b pb-2">Your GPA History</h2>
              {gpaHistory.length > 0 ? (
                <ul className="space-y-2">
                  {gpaHistory.map((entry, idx) => (
                    <li key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <span className="font-medium text-black">{entry.name}</span>
                        <span className="text-xs text-gray-500 ml-2 text-black">{entry.date}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg text-[#008080]">{entry.gpa.toFixed(2)}</span>
                        <button 
                          onClick={() => removeGpaEntry(entry.name)} 
                          className="text-red-500 hover:text-red-700 font-medium text-sm cursor-pointer"
                        >
                          Remove
                        </button>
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
                  <p className="font-semibold mb-3 text-black">{user.university}</p>
                  <p className="text-sm text-gray-600 mb-1">Faculty</p>
                  <p className="font-semibold mb-3 text-black">{user.faculty}</p>
                  <p className="text-sm text-gray-600 mb-1">Degree</p>
                  <p className="font-semibold mb-3 text-black">{user.degree}</p>
                  <p className="text-sm text-gray-600 mb-1">Year</p>
                  <p className="font-semibold mb-4 text-black">{user.year}</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowUniSelection(true)} 
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium cursor-pointer"
                    >
                      Change
                    </button>
                    <button 
                      onClick={handleLeaveCommunity} 
                      className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium cursor-pointer"
                    >
                      Leave
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-gray-500 mb-4">You haven't joined a community yet.</p>
                  <button 
                    onClick={() => setShowUniSelection(true)} 
                    className="w-full bg-[#008080] text-white py-2 rounded-lg hover:bg-[#006666] transition-colors font-semibold cursor-pointer"
                  >
                    Join a Community
                  </button>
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
                            <td className="py-3 text-black">{index + 1}</td>
                            <td className="py-3 text-black">{u.email}</td>
                            <td className="py-3 text-right font-bold text-black">{u.gpa.toFixed(2)}</td>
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

            {/* GPA Formula Card */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-[#008080]">Calculate Your Final GPA</h2>
                <button 
                  onClick={() => setShowGpaFormula(!showGpaFormula)} 
                  className="px-4 py-2 bg-[#008080] text-white rounded-lg hover:bg-[#006666] transition-colors text-sm font-medium cursor-pointer"
                >
                  {showGpaFormula ? "Cancel" : "Edit"}
                </button>
              </div>
              
              {showGpaFormula ? (
                <div>
                  <div className="mb-4">
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Number of Years</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={numSemesters}
                        onChange={(e) => {
                          const newNumYears = Number(e.target.value);
                          setNumSemesters(newNumYears);
                          // Ensure yearWeights array matches the new number of years
                          if (newNumYears > yearWeights.length) {
                            // Add more weights if needed
                            const newWeights = [...yearWeights];
                            for (let i = yearWeights.length; i < newNumYears; i++) {
                              newWeights.push(1); // Default weight of 1
                            }
                            setYearWeights(newWeights);
                          } else if (newNumYears < yearWeights.length) {
                            // Truncate weights if needed
                            setYearWeights(yearWeights.slice(0, newNumYears));
                          }
                        }}
                        className="w-full p-2 border border-gray-300 rounded text-black"
                      />
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Year Weights</label>
                      <div className="space-y-2">
                        {Array.from({ length: numSemesters }).map((_, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span className="w-20 text-black">Year {i + 1}</span>
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={yearWeights[i] || 1}
                              onChange={(e) => {
                                const newWeights = [...yearWeights];
                                // Ensure the array is long enough
                                while (newWeights.length <= i) {
                                  newWeights.push(1);
                                }
                                newWeights[i] = Number(e.target.value);
                                setYearWeights(newWeights);
                              }}
                              className="flex-1 p-2 border border-gray-300 rounded text-black"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button 
                      onClick={resetGpaFormula}
                      className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
                    >
                      Reset to Default
                    </button>
                    <button 
                      onClick={saveGpaFormula}
                      className="px-4 py-2 rounded-lg bg-[#008080] text-white hover:bg-[#006666] transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                    <button 
                      onClick={recalculateFinalGPA}
                      className="px-4 py-2 rounded-lg bg-[#008080] text-white hover:bg-[#006666] transition-colors cursor-pointer"
                    >
                      Recalculate GPA
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-black mb-4">
                  <p>Current GPA Formula: <span className="font-bold">Weighted Average of Year Averages</span></p><br/>
                  <p>Final GPA: <span className="font-bold">{user.gpa.toFixed(2)}</span></p>
                  <div className="mt-2">
                    <p className="font-medium">Current Year Weights:</p>
                    {yearWeights.map((weight, i) => (
                      <span key={i} className="mr-2">
                        Year {i + 1}: <span className="font-bold">{weight}</span><br/>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Calculation Details */}
              {yearAverages.length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium text-gray-700">Calculation Details</h3>
                    <button 
                      onClick={() => setShowCalculationDetails(!showCalculationDetails)} 
                      className="text-sm text-[#008080] hover:text-[#006666] cursor-pointer"
                    >
                      {showCalculationDetails ? "Hide" : "Show"}
                    </button>
                  </div>
                  
                  {showCalculationDetails && (
                    <div className="mt-2 space-y-1 text-sm">
                      <div className="font-medium">Year Averages:</div>
                      {yearAverages.map((avg, i) => (
                        <div key={i} className="flex justify-between">
                          <span>Year {i + 1}:</span>
                          <span className="font-medium">{avg.toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="font-medium mt-2">Weights:</div>
                      <div className="flex justify-between">
                        <span>Weights:</span>
                        <span className="font-medium">{yearWeights.slice(0, yearAverages.length).join(", ")}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Modal Overlay */}
      {showUniSelection && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          {renderUniversitySelection()}
        </div>
      )}
    </div>
  );
}