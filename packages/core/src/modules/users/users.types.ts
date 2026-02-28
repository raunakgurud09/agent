export interface CreateUserInput {
  age: number;
  first_name: string;
  last_name?: string;
  email: string;
}

export interface UpdateUserInput {
  first_name?: string;
  last_name?: string;
  age?: number;
  email?: string;
}

export interface UserDto {
  id: number;
  first_name: string;
  last_name: string | null;
  age: number;
  email: string;
  createdAt: string;
  updatedAt: string;
}
