import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'
import type { CreateOrganizationInput, UpdateOrganizationInput } from '@/lib/validations'

// ============================================
// Types
// ============================================

export interface OrganizationMemberUser {
  id: string
  name: string
  email: string
  image: string | null
}

export interface OrganizationMember {
  id: string
  userId: string
  organizationId: string
  role: string
  joinedAt: Date
  user: OrganizationMemberUser
}

export interface OrganizationPlan {
  id: string
  name: string
  type: string
}

export interface OrganizationWithDetails {
  id: string
  name: string
  slug: string
  description: string | null
  website: string | null
  logoUrl: string | null
  coverImageUrl: string | null
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  country: string | null
  isVerified: boolean
  verifiedAt: Date | null
  socialLinks: Record<string, unknown> | null
  planId: string | null
  createdAt: Date
  updatedAt: Date
  members: OrganizationMember[]
  plan: OrganizationPlan | null
  _count: { hackathons: number }
}

// ============================================
// Organization Service
// ============================================

export const organizationService = {
  /**
   * Get organization by ID
   */
  async getById(id: string) {
    return db.organization.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        plan: true,
        _count: { select: { hackathons: true } },
      },
    })
  },

  /**
   * Get organization by slug
   */
  async getBySlug(slug: string) {
    return db.organization.findUnique({
      where: { slug },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        _count: { select: { hackathons: true } },
      },
    })
  },

  /**
   * Get all organizations for a user
   */
  async getByUserId(userId: string) {
    return db.organization.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        plan: true,
        _count: { select: { hackathons: true } },
      },
    })
  },

  /**
   * Create a new organization
   */
  async create(userId: string, data: CreateOrganizationInput) {
    // Generate unique slug
    let slug = generateSlug(data.name)
    let slugExists = await db.organization.findUnique({ where: { slug } })
    let counter = 1
    while (slugExists) {
      slug = `${generateSlug(data.name)}-${counter}`
      slugExists = await db.organization.findUnique({ where: { slug } })
      counter++
    }

    // Create organization with owner
    const organization = await db.organization.create({
      data: {
        ...data,
        slug,
        members: {
          create: {
            userId,
            role: 'owner',
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
      },
    })

    // Update user role to ORG if not already
    await db.user.update({
      where: { id: userId },
      data: { role: 'ORG' },
    })

    return organization
  },

  /**
   * Update an organization
   */
  async update(id: string, data: UpdateOrganizationInput) {
    return db.organization.update({
      where: { id },
      data,
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
      },
    })
  },

  /**
   * Delete an organization
   */
  async delete(id: string) {
    return db.organization.delete({ where: { id } })
  },

  /**
   * Add a member to organization
   */
  async addMember(organizationId: string, userId: string, role = 'member') {
    return db.organizationMember.create({
      data: {
        organizationId,
        userId,
        role,
      },
    })
  },

  /**
   * Remove a member from organization
   */
  async removeMember(organizationId: string, userId: string) {
    return db.organizationMember.delete({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
  },

  /**
   * Update member role
   */
  async updateMemberRole(organizationId: string, userId: string, role: string) {
    return db.organizationMember.update({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
      data: { role },
    })
  },

  /**
   * Check if user is a member of organization
   */
  async isMember(organizationId: string, userId: string) {
    const member = await db.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
    return !!member
  },

  /**
   * Check if user is owner/admin of organization
   */
  async isOwnerOrAdmin(organizationId: string, userId: string) {
    const member = await db.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
    return member?.role === 'owner' || member?.role === 'admin'
  },

  /**
   * Get all verified organizations
   */
  async getVerified() {
    return db.organization.findMany({
      where: { isVerified: true },
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        description: true,
        _count: { select: { hackathons: true } },
      },
    })
  },

  /**
   * Verify an organization (admin only)
   */
  async verify(id: string) {
    return db.organization.update({
      where: { id },
      data: {
        isVerified: true,
        verifiedAt: new Date(),
      },
    })
  },

  /**
   * Get all organizations for sitemap
   */
  async getAllForSitemap() {
    return db.organization.findMany({
      where: { isVerified: true },
      select: {
        slug: true,
        updatedAt: true,
      },
    })
  },
}
