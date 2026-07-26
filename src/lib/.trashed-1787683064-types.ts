export interface RegistrationData {
  fullName: string;
  fatherName: string;
  dob: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobileNumber: string;
  state: string;
  district: string;
  villageTown: string;
  pinCode: string;
  qualification: string;
  occupation: string;
  preferredLanguage: 'Assamese' | 'Hindi' | 'English';
  declarationAccepted: boolean;
}

export interface RegistrationRecord extends RegistrationData {
  id: string;
  applicationId: string;
  createdAt: string;
  status?: string;
}

export interface IndianStateDistricts {
  [stateName: string]: string[];
}
