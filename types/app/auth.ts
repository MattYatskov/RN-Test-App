export interface AuthUser {
  uid: string;
  isAnonymous: boolean;
  initialized: boolean;
}

export interface SecureSession {
  uid: string;
  storedAt: number;
}
