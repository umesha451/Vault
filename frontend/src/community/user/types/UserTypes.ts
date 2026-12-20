export interface CurrentUser {
  id: number;
  name: string;
  email: string;
}

export interface CurrentUserResponse {
  results: CurrentUser[];
}

export interface DeleteCurrentUserPayload {
  password: string;
}

export interface DeleteAccountFormData {
  password: string;
}
