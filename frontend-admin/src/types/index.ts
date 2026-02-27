export interface User {
  id: string
  email: string
  name: string
  role: number
  is_active: boolean
}

export interface AuthResponse {
  access_token: string
  token_type: string
}
