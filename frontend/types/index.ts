export type User = {
  _id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  createdAt?: string;
};

export type Course = {
  _id: string;
  courseName: string;
  description: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  [key: string]: unknown;
} & T;
