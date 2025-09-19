export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  status?: 'Active' | 'Inactive'; // Added for user management
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  bio: string;
  experience: number;
  rating: number;
  reviews: number;
  availability: { day: string; slots: string[] }[];
  status?: 'Active' | 'Inactive'; // Added for doctor management
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string; // Added full content for the details page
  imageUrl: string;
  author: string;
  publishedDate: string;
}

export interface Appointment {
    id: string;
    patientName: string;
    doctorName?: string; // Added for admin/doctor views
    date: string;
    time: string;
    status: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface ChatMessage {
    sender: 'user' | 'bot';
    text: string;
}