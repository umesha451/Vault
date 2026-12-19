export interface SignedInUser {
  id: number;
  name: string;
  email: string;
}

export interface SignedInUserResponse {
  results: SignedInUser[];
}

export interface SignInFormData {
  email: string;
  password: string;
}

export interface SignUpFormData {
  name: string;
  email: string;
  password: string;
}
