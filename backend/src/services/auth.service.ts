import pool from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  address: string;
  role: string;
  created_at: Date;
  updated_at: Date;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  address: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
}

export const authService = {
  // Register new normal user
  async register(data: RegisterData): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const { name, email, password, address } = data;

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existingUser.rows.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at, updated_at`,
      [name, email, hashedPassword, address, 'NORMAL_USER']
    );

    const user = result.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    return { user, token };
  },

  // Login user (all roles)
  async login(data: LoginData): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const { email, password } = data;

    // Find user
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = result.rows[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  },

  // Change password (authenticated users)
  async changePassword(
    userId: number,
    data: ChangePasswordData
  ): Promise<{ message: string }> {
    const { oldPassword, newPassword } = data;

    // Get current user password
    const result = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = result.rows[0];

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isOldPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hashedNewPassword, userId]
    );

    return { message: 'Password changed successfully' };
  },

  // Get user by ID
  async getUserById(userId: number): Promise<Omit<User, 'password'> | null> {
    const result = await pool.query(
      'SELECT id, name, email, address, role, created_at, updated_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  },
};
