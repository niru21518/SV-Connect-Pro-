"use client";

import React, {
    useState,
    useEffect,
    useTransition
} from "react";
import {
    stateDistrictsData,
    qualificationOptions,
    preferredLanguages
} from "@/lib/locationData";
import {
    RegistrationData
} from "@/lib/types";
import {
    submitRegistration
} from "@/lib/firestoreService";
import {
    CheckCircle2,
    FileText,
    Send,
    RefreshCw,
    AlertCircle
} from "lucide-react";

// Generate Days, Months, Years for DOB Dropdowns
const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i));

export default function RegistrationPage() {
    const [formData, setFormData] = useState<RegistrationData>({
        fullName: "",
        fatherName: "",
        dob: "",
        age: 0,
        gender: "Male",
        mobileNumber: "",
        state: "",
        district: "",
        villageTown: "",
        pinCode: "",
        qualification: qualificationOptions[0],
        occupation: "",
        preferredLanguage: "Hindi",
        declarationAccepted: false,
    });

    const [dobDay, setDobDay] = useState("");
    const [dobMonth, setDobMonth] = useState("");
    const [dobYear, setDobYear] = useState("");
    const [occupationDetails, setOccupationDetails] = useState("");

    const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isPending, startTransition] = useTransition();

    // Auto calculate age when DOB dropdowns change
    useEffect(() => {
        if (dobDay && dobMonth && dobYear) {
            const birthDate = new Date(Number(dobYear), Number(dobMonth) - 1, Number(dobDay));
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                calculatedAge--;
            }
            
            const formattedDob = `${dobYear}-${dobMonth}-${dobDay}`;
            const finalAge = calculatedAge > 0 ? calculatedAge : 0;

            setFormData((prev) => ({
                ...prev,
                dob: formattedDob,
                age: finalAge,
            }));
        } else {
            setFormData((prev) => ({ ...prev, dob: "", age: 0 }));
        }
    }, [dobDay, dobMonth, dobYear]);

    // Check if user is underage
    const isDobComplete = dobDay !== "" && dobMonth !== "" && dobYear !== "";
    const isUnderage = isDobComplete && formData.age < 17;

    // Dynamic district update when state changes
    const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedState = e.target.value;
        const districts = stateDistrictsData[selectedState] || [];
        setAvailableDistricts(districts);
        setFormData((prev) => ({
            ...prev,
            state: selectedState,
            district: districts.length > 0 ? districts[0] : "",
        }));
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;
        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({ ...prev, [name]: checked }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
        
        // Reset dynamic occupation details if occupation changes
        if (name === "occupation") {
            setOccupationDetails("");
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");

        // Validation
        if (!formData.fullName.trim()) {
            setErrorMessage("Kripya apna Full Name bharein.");
            return;
        }
        if (!formData.fatherName.trim()) {
            setErrorMessage("Kripya Father's Name bharein.");
            return;
        }
        if (!isDobComplete) {
            setErrorMessage("Kripya poori Date of Birth chunein (Day/Month/Year).");
            return;
        }
        if (isUnderage) {
            setErrorMessage("Kshama karein, apki umar 17 varsh se kam hai. Aap eligible nahi hain.");
            return;
        }
        // Strict Mobile Validation
        if (!/^[6-9]\d{9}$/.test(formData.mobileNumber)) {
            setErrorMessage("Kripya sahi 10-digit Mobile Number bharein (6-9 se shuru hona chahiye).");
            return;
        }
        if (!formData.state) {
            setErrorMessage("Kripya State chunein.");
            return;
        }
        if (!formData.district) {
            setErrorMessage("Kripya District chunein.");
            return;
        }
        if (!formData.villageTown.trim()) {
            setErrorMessage("Kripya Village/Town bharein.");
            return;
        }
        // Strict PIN Code Validation
        if (!/^[1-9]\d{5}$/.test(formData.pinCode)) {
            setErrorMessage("Kripya sahi 6-digit PIN Code bharein.");
            return;
        }
        if (!formData.occupation.trim()) {
            setErrorMessage("Kripya Occupation chunein.");
            return;
        }
        
        // Dynamic Occupation Validation
        if (["Student", "Job", "Business"].includes(formData.occupation) && !occupationDetails.trim()) {
            setErrorMessage(`Kripya apne ${formData.occupation} ki details bharein.`);
            return;
        }

        if (!formData.declarationAccepted) {
            setErrorMessage("Kripya Declaration Checkbox ko accept karein.");
            return;
        }

        // To not break existing Firebase schema, we merge occupation details into the occupation string
        const finalSubmissionData = { ...formData };
        if (occupationDetails.trim()) {
            finalSubmissionData.occupation = `${formData.occupation} (${occupationDetails.trim()})`;
        }

        startTransition(async () => {
            try {
                const res = await submitRegistration(finalSubmissionData);
                if (res.success) {
                    setIsSubmitted(true);
                } else {
                    setErrorMessage("Form submit karne me samasya aayi. Kripya punah prayas karein.");
                }
            } catch (err) {
                setErrorMessage("Server error. Kripya punah prayas karein.");
            }
        });
    };

    const resetForm = () => {
        setIsSubmitted(false);
        setFormData({
            fullName: "",
            fatherName: "",
            dob: "",
            age: 0,
            gender: "Male",
            mobileNumber: "",
            state: "",
            district: "",
            villageTown: "",
            pinCode: "",
            qualification: qualificationOptions[0],
            occupation: "",
            preferredLanguage: "Hindi",
            declarationAccepted: false,
        });
        setDobDay("");
        setDobMonth("");
        setDobYear("");
        setOccupationDetails("");
        setAvailableDistricts([]);
        setErrorMessage("");
    };

    return (
        <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-3xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                        Registration Form
                    </h1>
                    <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
                        Kripya apni sahi jankari niche diye gaye form me bharein.
                    </p>
                </header>

                {isSubmitted ? (
                    /* REDESIGNED SUCCESS PAGE */
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 sm:p-12 text-center transition-all animate-fadeIn">
                        <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-6 shadow-inner">
                            <CheckCircle2 className="w-12 h-12" />
                        </div>

                        <div className="space-y-5 max-w-lg mx-auto">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-600">
                                🎉 Congratulations!
                            </h2>
                            <p className="text-lg text-slate-700 font-medium">
                                Registration Successfully Submitted.
                            </p>
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
                                <p className="font-semibold text-emerald-800 text-lg">
                                    Our Team Will Contact You Soon.
                                </p>
                                <p className="mt-2 text-sm text-emerald-700 font-medium">
                                    Please Keep Your Mobile Number Active.
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <button
                                onClick={resetForm}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg transition-all"
                            >
                                <RefreshCw className="w-5 h-5" />
                                New Registration
                            </button>
                        </div>
                    </div>
                ) : (
                    /* FORM VIEW */
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-4 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2 font-semibold text-lg">
                                <FileText className="w-5 h-5" /> Registration Details
                            </div>
                            <span className="text-xs bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-md font-mono">
                                All fields required
                            </span>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                            {errorMessage && (
                                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-sm font-medium">
                                    <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Full Name */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Full Name <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        required
                                        value={formData.fullName}
                                        onChange={handleInputChange}
                                        placeholder="Apna pura naam bharein"
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition"
                                    />
                                </div>

                                {/* Father's Name */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Father's Name <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="fatherName"
                                        required
                                        value={formData.fatherName}
                                        onChange={handleInputChange}
                                        placeholder="Pita ka naam bharein"
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition"
                                    />
                                </div>

                                {/* Date of Birth - Converted to Dropdowns */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Date of Birth <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <select
                                            value={dobDay}
                                            onChange={(e) => setDobDay(e.target.value)}
                                            required
                                            className="w-1/3 px-2 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none bg-white"
                                        >
                                            <option value="">Day</option>
                                            {days.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                        <select
                                            value={dobMonth}
                                            onChange={(e) => setDobMonth(e.target.value)}
                                            required
                                            className="w-1/3 px-2 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none bg-white"
                                        >
                                            <option value="">Month</option>
                                            {months.map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                        <select
                                            value={dobYear}
                                            onChange={(e) => setDobYear(e.target.value)}
                                            required
                                            className="w-1/3 px-2 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none bg-white"
                                        >
                                            <option value="">Year</option>
                                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                                        </select>
                                    </div>
                                    {isUnderage && (
                                        <p className="mt-1 text-xs text-rose-600 font-semibold flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Age must be 17 or above.
                                        </p>
                                    )}
                                </div>

                                {/* Age (Auto Calculate) */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Age <span className="text-xs text-blue-600 font-normal">(Auto Calculated)</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            name="age"
                                            readOnly
                                            value={formData.age || ""}
                                            placeholder="Auto Calculate"
                                            className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-sm font-bold outline-none cursor-not-allowed ${isUnderage ? 'text-rose-600' : 'text-slate-700'}`}
                                        />
                                        <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-medium">Years</span>
                                    </div>
                                </div>

                                {/* IF UNDERAGE, DISABLE BELOW FIELDS */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Gender <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleInputChange}
                                        disabled={isUnderage}
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Mobile Number */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Mobile Number <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-2.5 text-sm text-slate-500 font-medium">+91</span>
                                        <input
                                            type="tel"
                                            name="mobileNumber"
                                            maxLength={10}
                                            required
                                            disabled={isUnderage}
                                            value={formData.mobileNumber}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, "");
                                                setFormData((prev) => ({ ...prev, mobileNumber: val }));
                                            }}
                                            placeholder="10 digit mobile number"
                                            className="w-full pl-12 pr-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                </div>

                                {/* State */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        State <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        name="state"
                                        required
                                        disabled={isUnderage}
                                        value={formData.state}
                                        onChange={handleStateChange}
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        <option value="">-- State Chunein --</option>
                                        {Object.keys(stateDistrictsData).map((st) => (
                                            <option key={st} value={st}>{st}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* District */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        District <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        name="district"
                                        required
                                        disabled={!formData.state || isUnderage}
                                        value={formData.district}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        {!formData.state ? (
                                            <option value="">Pehle State chunein</option>
                                        ) : availableDistricts.length > 0 ? (
                                            availableDistricts.map((dist) => (
                                                <option key={dist} value={dist}>{dist}</option>
                                            ))
                                        ) : (
                                            <option value="">No districts available</option>
                                        )}
                                    </select>
                                </div>

                                {/* Village/Town */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Village/Town <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="villageTown"
                                        required
                                        disabled={isUnderage}
                                        value={formData.villageTown}
                                        onChange={handleInputChange}
                                        placeholder="Village ya Town ka naam"
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    />
                                </div>

                                {/* PIN Code */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        PIN Code <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="pinCode"
                                        maxLength={6}
                                        required
                                        disabled={isUnderage}
                                        value={formData.pinCode}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, "");
                                            setFormData((prev) => ({ ...prev, pinCode: val }));
                                        }}
                                        placeholder="6 digit PIN Code"
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    />
                                </div>

                                {/* Qualification */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Qualification <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        name="qualification"
                                        required
                                        disabled={isUnderage}
                                        value={formData.qualification}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        {qualificationOptions.map((q) => (
                                            <option key={q} value={q}>{q}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Occupation Dropdown */}
                                <div className="sm:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Occupation <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        name="occupation"
                                        required
                                        disabled={isUnderage}
                                        value={formData.occupation}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        <option value="">-- Select Occupation --</option>
                                        <option value="Student">Student</option>
                                        <option value="Bekar">Bekar</option>
                                        <option value="Normal Work">Normal Work</option>
                                        <option value="Job">Job</option>
                                        <option value="Business">Business</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Dynamic Occupation Details */}
                                {["Student", "Job", "Business"].includes(formData.occupation) && (
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">
                                            {formData.occupation === "Student" ? "School/College Name" :
                                             formData.occupation === "Job" ? "Company Name" :
                                             "Business Details"} <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            disabled={isUnderage}
                                            value={occupationDetails}
                                            onChange={(e) => setOccupationDetails(e.target.value)}
                                            placeholder={`Enter your ${formData.occupation === "Student" ? "School/College" : formData.occupation === "Job" ? "Company" : "Business"} details`}
                                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm outline-none transition disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                                        />
                                    </div>
                                )}

                                {/* Preferred Language */}
                                <div className="sm:col-span-1 sm:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Preferred Language <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {preferredLanguages.map((lang) => (
                                            <label
                                                key={lang}
                                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium transition ${isUnderage ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${
                                                    formData.preferredLanguage === lang
                                                        ? "bg-blue-50 border-blue-600 text-blue-700 font-semibold shadow-sm"
                                                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="preferredLanguage"
                                                    value={lang}
                                                    disabled={isUnderage}
                                                    checked={formData.preferredLanguage === lang}
                                                    onChange={handleInputChange}
                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                                />
                                                {lang}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Declaration Checkbox */}
                                <div className="sm:col-span-2 bg-slate-50 border border-slate-200 p-4 rounded-xl">
                                    <label className={`flex items-start gap-3 ${isUnderage ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                                        <input
                                            type="checkbox"
                                            name="declarationAccepted"
                                            disabled={isUnderage}
                                            checked={formData.declarationAccepted}
                                            onChange={handleInputChange}
                                            className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 shrink-0"
                                        />
                                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                            Main ghoshna karta/karti hoon ki mere dwara di gayi uparukta sabhi jankari satya aur sahi hai.
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={isPending || isUnderage}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isPending ? (
                                        <>
                                            <RefreshCw className="w-5 h-5 animate-spin" /> Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-5 h-5" /> Submit Registration
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Footer Modified: Removed Badge */}
                <footer className="mt-8 text-center text-xs text-slate-500">
                    <p>© {new Date().getFullYear()} All rights reserved.</p>
                </footer>
            </div>
        </main>
    );
}
