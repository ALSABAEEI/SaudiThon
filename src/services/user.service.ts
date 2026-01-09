import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import type { RegisterInput } from '@/lib/validations'

// ============================================
// User Service
// ============================================

export const userService = {
  /**
   * Get user by ID
   */
  async getById(id: string) {
    return db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        bio: true,
        preferences: true,
        createdAt: true,
      },
    })
  },

  /**
   * Get user by email
   */
  async getByEmail(email: string) {
    return db.user.findUnique({
      where: { email: email.toLowerCase() },
    })
  },

  /**
   * Register a new user
   */
  async register(data: Omit<RegisterInput, 'confirmPassword'>) {
    const passwordHash = await bcrypt.hash(data.password, 12)

    return db.user.create({
      data: {
        email: data.email.toLowerCase(),
        name: data.name,
        passwordHash,
      },
    })
  },

  /**
   * Update user profile
   */
  async update(id: string, data: { name?: string; bio?: string; image?: string; preferences?: object }) {
    return db.user.update({
      where: { id },
      data,
    })
  },

  /**
   * Create password reset token
   */
  async createPasswordResetToken(email: string) {
    const user = await this.getByEmail(email)
    if (!user) return null

    // Delete existing tokens
    await db.passwordResetToken.deleteMany({
      where: { email: user.email },
    })

    // Create new token
    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 3600000) // 1 hour

    await db.passwordResetToken.create({
      data: {
        email: user.email,
        token,
        expires,
      },
    })

    return token
  },

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string) {
    const resetToken = await db.passwordResetToken.findUnique({
      where: { token },
    })

    if (!resetToken || resetToken.expires < new Date()) {
      return { success: false, error: 'Invalid or expired token' }
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)

    await db.user.update({
      where: { email: resetToken.email },
      data: { passwordHash },
    })

    await db.passwordResetToken.delete({
      where: { token },
    })

    return { success: true }
  },

  /**
   * Update user role (admin only)
   */
  async updateRole(userId: string, role: 'USER' | 'ORG' | 'ADMIN') {
    return db.user.update({
      where: { id: userId },
      data: { role },
    })
  },

  /**
   * Get all users (admin)
   */
  async getAll(page = 1, limit = 20) {
    const [users, total] = await Promise.all([
      db.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ createdAt: 'desc' }],
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              bookmarks: true,
              organizations: true,
            },
          },
        },
      }),
      db.user.count(),
    ])

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  },
}
