"use client";
import { useState, ChangeEvent } from "react";

interface Subject {
  name: string;
  credits: string;
  grade: string;
}

interface GPACalculatorProps {
  onGpaCalculated?: (gpa: number) => void;
}

export default function GPACalculator({ onGpaCalculated }: GPACalculatorProps) {
  const [numSubjects, setNumSubjects] = useState<number>(0);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [finalGpa, setFinalGpa] = useState<number | null>(null);

  const defaultGpaValues: Record<string, number> = {
    "A+": 4.0,
    "A": 4.0,
    "A-": 3.7,
    "B+": 3.3,
    "B": 3.0,
    "B-": 2.7,
    "C+": 2.3,
    "C": 2.0,
    "C-": 1.7,
    "D+": 1.3,
    "D": 1.0,
    "E": 0.0,
  };

  const [gpaValues, setGpaValues] = useState<Record<string, number>>(defaultGpaValues);

  const grades = Object.keys(gpaValues);

  const handleSubjectCount = (e: ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value) || 0;
    setNumSubjects(count);
    setSubjects(
      Array.from({ length: count }, () => ({
        name: "",
        credits: "",
        grade: "",
      }))
    );
  };

  const handleSubjectChange = (
    index: number,
    field: keyof Subject,
    value: string
  ) => {
    const updatedSubjects = [...subjects];
    updatedSubjects[index][field] = value;
    setSubjects(updatedSubjects);
  };

  const handleGpaValueChange = (grade: string, value: string) => {
    setGpaValues({ ...gpaValues, [grade]: parseFloat(value) || 0 });
  };

  const calculateGPA = () => {
    let totalPoints = 0;
    let totalCredits = 0;

    subjects.forEach((subj) => {
      const gp = gpaValues[subj.grade];
      const cp = parseFloat(subj.credits);
      if (!isNaN(gp) && !isNaN(cp)) {
        totalPoints += gp * cp;
        totalCredits += cp;
      }
    });

    const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
    setFinalGpa(parseFloat(gpa.toFixed(2)));
    
    // Call the callback if provided
    if (onGpaCalculated) {
      onGpaCalculated(parseFloat(gpa.toFixed(2)));
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6">
      <h1 className="text-xl sm:text-2xl lg:text-[3rem] font-bold text-[#008080] mb-6">Calculate Your GPA</h1>

      {/* Grade Points Display */}
      <div className="bg-white shadow-lg rounded-2xl p-4 sm:p-6 w-full max-w-2xl lg:w-[42rem] mb-6 border-4 border-solid border-[#DAA520]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h2 className="text-sm sm:text-base lg:text-xl font-semibold text-gray-700">
            Grade Point Values
          </h2>
          <button
            onClick={() => setIsCustomizing(!isCustomizing)}
            className="text-xs sm:text-sm bg-[#008080] text-white px-3 sm:px-4 py-2 rounded-lg hover:scale-105 transition"
          >
            {isCustomizing ? "Done" : "Customize Grade Points"}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {grades.map((grade) => (
            <div key={grade} className="flex items-center justify-between border rounded-lg px-2 sm:px-3 py-2">
              <span className="font-medium text-gray-700 text-sm sm:text-base">{grade}</span>
              {isCustomizing ? (
                <input
                  type="number"
                  step="0.01"
                  className="w-12 sm:w-16 lg:w-20 border rounded-lg text-center px-1 sm:px-2 py-1 text-sm focus:ring-2 focus:ring-[#008080] text-black"
                  value={gpaValues[grade]}
                  onChange={(e) => handleGpaValueChange(grade, e.target.value)}
                />
              ) : (
                <span className="text-gray-600 text-sm sm:text-base">{gpaValues[grade].toFixed(2)}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Number of Subjects */}
      <div className="bg-white shadow-lg rounded-2xl p-4 sm:p-6 w-full max-w-2xl mb-6 border-4 border-solid border-[#DAA520]">
        <label className="block text-base sm:text-lg font-semibold text-gray-700 mb-2">
          Number of Subjects
        </label>
        <input
          type="number"
          min="1"
          className="w-full border rounded-lg px-3 py-2 text-black focus:ring-2 focus:ring-[#008080]"
          value={numSubjects}
          onChange={handleSubjectCount}
        />
      </div>

      {/* Subject Inputs */}
      {subjects.length > 0 && (
        <div className="bg-white shadow-lg rounded-2xl p-4 sm:p-6 w-full max-w-2xl mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-4">
            Enter Subject Details
          </h2>
          {subjects.map((subj, index) => (
            <div
              key={index}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4"
            >
              <input
                type="text"
                placeholder="Subject Name"
                className="col-span-1 sm:col-span-2 lg:col-span-2 border rounded-lg px-3 py-2 text-black focus:ring-2 focus:ring-[#008080] text-sm sm:text-base"
                value={subj.name}
                onChange={(e) =>
                  handleSubjectChange(index, "name", e.target.value)
                }
              />
              <input
                type="number"
                placeholder="Credits"
                className="border rounded-lg px-3 py-2 text-black focus:ring-2 focus:ring-[#008080] text-sm sm:text-base"
                value={subj.credits}
                onChange={(e) =>
                  handleSubjectChange(index, "credits", e.target.value)
                }
              />
              <select
                className="border rounded-lg px-3 py-2 text-black focus:ring-2 focus:ring-[#008080] text-sm sm:text-base"
                value={subj.grade}
                onChange={(e) =>
                  handleSubjectChange(index, "grade", e.target.value)
                }
              >
                <option value="">Select Grade</option>
                {grades.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Calculate Button */}
      {subjects.length > 0 && (
        <button
          onClick={calculateGPA}
          className="bg-[#008080] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl shadow-lg hover:scale-105 transition text-base sm:text-lg"
        >
          Calculate GPA
        </button>
      )}

      {/* GPA Result */}
      {finalGpa !== null && (
        <div className="mt-6 text-xl sm:text-2xl font-bold text-[#008080]">
          Your GPA: {finalGpa}
        </div>
      )}
    </div>
  );
}