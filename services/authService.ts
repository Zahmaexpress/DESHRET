import { User, HandProfile, Order, CartItem } from '../types';

const USERS_KEY = 'deshret_users';
const CURRENT_USER_KEY = 'deshret_current_user_id';

// Initial Demo Data
const DEMO_USER: User = {
  id: 'user-demo-1',
  name: 'Demo User',
  email: 'user@deshret.com',
  password: '123',
  orders: [],
  cart: []
};

const getUsers = (): User[] => {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    // Initialize with demo user if empty
    localStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]));
    return [DEMO_USER];
  }
  return JSON.parse(stored);
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const authService = {
  login: (email: string, pass: string): User | null => {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, user.id);
      return user;
    }
    return null;
  },

  register: (name: string, email: string, pass: string): User | null => {
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return null; // User exists
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      password: pass,
      orders: [],
      cart: []
    };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(CURRENT_USER_KEY, newUser.id);
    return newUser;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const id = localStorage.getItem(CURRENT_USER_KEY);
    if (!id) return null;
    const users = getUsers();
    return users.find(u => u.id === id) || null;
  },

  updateUser: (updatedUser: User) => {
    const users = getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      saveUsers(users);
    }
  }
};