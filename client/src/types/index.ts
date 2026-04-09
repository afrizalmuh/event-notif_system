export interface IEvent {
  _id: string;
  email: string;
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  emailSent?: boolean;
  emailError?: string;
}

export interface CreateEventPayload {
  email: string;
  date: string;
  description: string;
}

export interface UpdateEventPayload {
  email?: string;
  date?: string;
  description?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
