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
    ShieldCheck,
    UserCheck,
    FileText,
    Send,
    Sparkles,
    RefreshCw,
    AlertCircle
} from "lucide-react";

export default function RegistrationPage() {
    const [formData,
        setFormData] = useState < RegistrationData > ({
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

    const [availableDistricts,
        setAvailableDistricts] = useState < string[] > ([]);
    const [isSubmitted,
        setIsSubmitted] = useState(false);
    const [errorMessage,
        setErrorMessage] = useState("");
    const [isPending,
        startTransition] = useTransition();

    // Auto calculate age when DOB changes
    useEffect(() => {
        if (formData.dob) {
            const today = new Date();
            const birthDate = new Date(formData.dob);
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                calculatedAge--;
            }
            setFormData((prev) => ({
                ...prev,
                age: calculatedAge > 0 ? calculatedAge: 0,
            }));
        } else {
            setFormData((prev) => ({
                ...prev, age: 0
            }));
        }
    },
        [formData.dob]);

    // Dynamic district update when state changes
    const handleStateChange = (e: React.ChangeEvent < HTMLSelectElement >) => {
        const selectedState = e.target.value;
        const districts = stateDistrictsData[selectedState] || [];
        setAvailableDistricts(districts);
        setFormData((prev) => ({
            ...prev,
            state: selectedState,
            district: districts.length > 0 ? districts[0]: "",
        }));
    };

    const handleInputChange = (
        e: React.ChangeEvent < HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement >
    ) => {
        const {
            name, value, type
        } = e.target;
        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({
                ...prev, [name]: checked
            }));
        } else {
            setFormData((prev) => ({
                ...prev, [value]: value, [name]: value
            }));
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
        if (!formData.dob) {
            setErrorMessage("Kripya Date of Birth chunein.");
            return;
        }
        if (!formData.mobileNumber.trim() || formData.mobileNumber.replace(/\D/g, "").length !== 10) {
            setErrorMessage("Kripya sahi 10-digit Mobile Number bharein.");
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
        if (!formData.pinCode.trim() || formData.pinCode.replace(/\D/g, "").length !== 6) {
            setErrorMessage("Kripya 6-digit PIN Code bharein.");
            return;
        }
        if (!formData.occupation.trim()) {
            setErrorMessage("Kripya Occupation bharein.");
            return;
        }
        if (!formData.declarationAccepted) {
            setErrorMessage("Kripya Declaration Checkbox ko accept karein.");
            return;
        }

        startTransition(async () => {
            try {
                const res = await submitRegistration(formData);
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
        setAvailableDistricts([]);
        setErrorMessage("");
    };

    return (
        <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-3xl mx-auto">
                {/* Header Branding */}
                <header className="text-center mb-8">
  <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
    Registration Form
  </h1>

  <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
    Kripya apni sahi jankari niche diye gaye form me bharein.
  </p>
</header>

                {isSubmitted ? (
                    /* THANK YOU VIEW */
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 sm:p-12 text-center transition-all animate-fadeIn">
                        <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-6 shadow-inner">
                            <CheckCircle2 className="w-12 h-12" />
                        </div>

                        <div className="space-y-5 max-w-lg mx-auto">

  <h2 className="text-4xl font-extrabold text-emerald-600">
    🎉 Congratulations!
  </h2>

  <p className="text-lg text-slate-700 font-medium">
    Registration Successfully Submitted.
  </p>

  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
    <p className="font-semibold text-emerald-800">
      Our Team Will Contact You Soon.
    </p>

    <p className="mt-2 text-sm text-emerald-700">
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
                ): (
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
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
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
                                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
                                />
                        </div>

                        {/* Date of Birth */}
                        <div className="sm:col-span-1">
                            <label className="block text-sm font-semibold text-slate-700 mb-1">
                                Date of Birth <span className="text-rose-500">*</span>
                            </label>
                            <input
                            type="date"
                            name="dob"
                            required
                            value={formData.dob}
                            onChange={handleInputChange}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
                            />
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
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-700 text-sm font-semibold outline-none cursor-not-allowed"
                            />
                        <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-medium">Years</span>
                    </div>
                </div>

                {/* Gender */}
                <div className="sm:col-span-1">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                        Gender <span className="text-rose-500">*</span>
                    </label>
                    <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition bg-white"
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
                        value={formData.mobileNumber}
                        onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            setFormData((prev) => ({ ...prev, mobileNumber: val }));
                        }}
                        placeholder="10 digit mobile number"
                        className="w-full pl-12 pr-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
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
                    value={formData.state}
                    onChange={handleStateChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition bg-white"
                    >
                    <option value="">-- State Chunein --</option>
                    {Object.keys(stateDistrictsData).map((st) => (
                        <option key={st} value={st}>
                            {st}
                        </option>
                    ))}
                </select>
            </div>

            {/* District (Dynamic) */}
            <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                    District <span className="text-xs text-blue-600 font-normal">(Dynamic)</span> <span className="text-rose-500">*</span>
                </label>
                <select
                    name="district"
                    required
                    disabled={!formData.state}
                    value={formData.district}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                    {!formData.state ? (
                        <option value="">Pehle State chunein</option>
                    ): availableDistricts.length > 0 ? (
                        availableDistricts.map((dist) => (
                            <option key={dist} value={dist}>
                                {dist}
                            </option>
                        ))
                    ): (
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
                value={formData.villageTown}
                onChange={handleInputChange}
                placeholder="Village ya Town ka naam"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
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
            value={formData.pinCode}
            onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setFormData((prev) => ({ ...prev, pinCode: val }));
            }}
            placeholder="6 digit PIN Code"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
            />
    </div>

    {/* Qualification (Dropdown starting from 8th Pass) */}
    <div className="sm:col-span-1">
        <label className="block text-sm font-semibold text-slate-700 mb-1">
            Qualification <span className="text-rose-500">*</span>
        </label>
        <select
            name="qualification"
            required
            value={formData.qualification}
            onChange={handleInputChange}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition bg-white"
            >
            {qualificationOptions.map((q) => (
                <option key={q} value={q}>
                    {q}
                </option>
            ))}
        </select>
    </div>

    {/* Occupation */}
    <div className="sm:col-span-1">
        <label className="block text-sm font-semibold text-slate-700 mb-1">
            Occupation <span className="text-rose-500">*</span>
        </label>
        <input
        type="text"
        name="occupation"
        required
        value={formData.occupation}
        onChange={handleInputChange}
        placeholder="Karyasthal / Vyavasay (e.g. Student, Service, Business)"
        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm outline-none transition"
        />
</div>

    {/* Preferred Language */}
    <div className="sm:col-span-1 sm:col-span-2">
        <label className="block text-sm font-semibold text-slate-700 mb-1">
            Preferred Language <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-3">
            {preferredLanguages.map((lang) => (
                <label
                    key={lang}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium cursor-pointer transition ${
                    formData.preferredLanguage === lang
                    ? "bg-blue-50 border-blue-600 text-blue-700 font-semibold shadow-sm": "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                    >
                    <input
                    type="radio"
                    name="preferredLanguage"
                    value={lang}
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
    <label className="flex items-start gap-3 cursor-pointer">
        <input
        type="checkbox"
        name="declarationAccepted"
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
disabled={isPending}
className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
>
{isPending ? (
<>
<RefreshCw className="w-5 h-5 animate-spin" /> Submitting...
</>
): (
<>
<Send className="w-5 h-5" /> Submit Registration
</>
)}
</button>
</div>
</form>
</div>
)}

{/* Footer */}
<footer className="mt-8 text-center text-xs text-slate-500">
<p>
© {new Date().getFullYear()} SV Connect Pro. All rights reserved.
</p>
</footer>
</div>
</main>
);
}