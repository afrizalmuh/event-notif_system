export interface IUser {
  _id: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvent {
  _id: string;
  email: string;
  date: Date;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IActivityLog {
  _id: string;
  userId: string;
  action: 'LOGIN' | 'LOGOUT';
  timestamp: Date;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
