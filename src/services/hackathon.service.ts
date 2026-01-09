import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'
import type { HackathonFilters, CreateHackathonInput, UpdateHackathonInput } from '@/lib/validations'

// ============================================
// Local Type Definitions
// ============================================

// Define enum types locally (avoiding @prisma/client imports)
type HackathonStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED'
type HackathonFormat = 'IN_PERSON' | 'ONLINE' | 'HYBRID'
type HackathonLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ALL_LEVELS'

// Category type
interface CategoryInfo {
  id: string
  name: string
  slug: string
  color: string | null
}

// Organization type
interface OrganizationInfo {
  id: string
  name: string
  slug: string
  logoUrl: string | null
}

// Tag type
interface TagInfo {
  id: string
  name: string
  slug: string
}

// ============================================
// Exported Types
// ============================================

export interface HackathonWithRelations {
  id: string
  title: string
  slug: string
  shortDescription: string
  fullDescription: string
  posterImageUrl: string | null
  bannerImageUrl: string | null
  startDate: Date
  endDate: Date
  applicationDeadline: Date | null
  format: HackathonFormat
  city: string | null
  country: string
  level: HackathonLevel
  isFree: boolean
  totalPrizePool: number | null
  currency: string
  status: HackathonStatus
  isFeatured: boolean
  category: CategoryInfo
  organization: OrganizationInfo
  tags: Array<{ tag: TagInfo }>
  _count: { bookmarks: number }
}

export interface HackathonListItem {
  id: string
  title: string
  slug: string
  shortDescription: string
  posterImageUrl: string | null
  startDate: Date
  endDate: Date
  applicationDeadline: Date | null
  format: HackathonFormat
  city: string | null
  country: string
  level: HackathonLevel
  isFree: boolean
  isFeatured: boolean
  totalPrizePool: number | null
  currency: string
  category: CategoryInfo
  organization: OrganizationInfo
  _count: { bookmarks: number }
}

export interface HackathonFeaturedItem {
  id: string
  title: string
  slug: string
  shortDescription: string
  posterImageUrl: string | null
  startDate: Date
  endDate: Date
  applicationDeadline: Date | null
  format: HackathonFormat
  city: string | null
  country: string
  isFree: boolean
  totalPrizePool: number | null
  currency: string
  category: CategoryInfo
  organization: OrganizationInfo
}

export interface PaginatedHackathons {
  hackathons: HackathonListItem[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasMore: boolean
  }
}

// ============================================
// Hackathon Service
// ============================================

export const hackathonService = {
  /**
   * Get paginated list of hackathons with filters
   */
  async list(filters: HackathonFilters): Promise<PaginatedHackathons> {
    const {
      search,
      categoryId,
      categories,
      country,
      city,
      format,
      formats,
      level,
      isFree,
      isFeatured,
      startDateFrom,
      startDateTo,
      status,
      organizationId,
      page,
      limit,
      sortBy,
    } = filters

    // Build where clause (using any to avoid Prisma type imports)
    const where: any = {
      // Only show published hackathons for public queries
      ...(status ? { status } : { status: 'PUBLISHED', isPublished: true }),
      ...(organizationId && { organizationId }),
      ...(categoryId && { categoryId }),
      ...(categories?.length && { categoryId: { in: categories } }),
      ...(country && { country }),
      ...(city && { city: { contains: city, mode: 'insensitive' } }),
      ...(format && { format }),
      ...(formats?.length && { format: { in: formats } }),
      ...(level && { level }),
      ...(typeof isFree === 'boolean' && { isFree }),
      ...(typeof isFeatured === 'boolean' && { isFeatured }),
      ...(startDateFrom && { startDate: { gte: new Date(startDateFrom) } }),
      ...(startDateTo && { startDate: { lte: new Date(startDateTo) } }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { shortDescription: { contains: search, mode: 'insensitive' } },
          { fullDescription: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    // Build order by (using any to avoid Prisma type imports)
    const orderBy: any[] = (() => {
      switch (sortBy) {
        case 'deadline':
          return [{ applicationDeadline: 'asc' }, { startDate: 'asc' }]
        case 'startDate':
          return [{ startDate: 'asc' }]
        case 'featured':
          return [{ isFeatured: 'desc' }, { featuredPriority: 'desc' }, { createdAt: 'desc' }]
        case 'popular':
          return [{ bookmarkCount: 'desc' }, { viewCount: 'desc' }]
        case 'newest':
        default:
          return [{ createdAt: 'desc' }]
      }
    })()

    // Execute query
    const [hackathons, total] = await Promise.all([
      db.hackathon.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          posterImageUrl: true,
          startDate: true,
          endDate: true,
          applicationDeadline: true,
          format: true,
          city: true,
          country: true,
          level: true,
          isFree: true,
          isFeatured: true,
          totalPrizePool: true,
          currency: true,
          category: {
            select: { id: true, name: true, slug: true, color: true },
          },
          organization: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
          _count: {
            select: { bookmarks: true },
          },
        },
      }),
      db.hackathon.count({ where }),
    ])

    return {
      hackathons: hackathons as HackathonListItem[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    }
  },

  /**
   * Get a single hackathon by slug with full details
   */
  async getBySlug(slug: string, incrementView = false) {
    const hackathon = await db.hackathon.findUnique({
      where: { slug },
      include: {
        category: true,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            description: true,
            website: true,
            isVerified: true,
          },
        },
        tags: {
          include: { tag: true },
        },
        _count: {
          select: { bookmarks: true },
        },
      },
    })

    if (hackathon && incrementView) {
      await db.hackathon.update({
        where: { id: hackathon.id },
        data: { viewCount: { increment: 1 } },
      })
    }

    return hackathon
  },

  /**
   * Get a single hackathon by ID
   */
  async getById(id: string) {
    return db.hackathon.findUnique({
      where: { id },
      include: {
        category: true,
        organization: true,
        tags: { include: { tag: true } },
      },
    })
  },

  /**
   * Create a new hackathon
   */
  async create(organizationId: string, data: CreateHackathonInput) {
    const { tagIds, ...hackathonData } = data

    // Generate unique slug
    let slug = generateSlug(data.title)
    let slugExists = await db.hackathon.findUnique({ where: { slug } })
    let counter = 1
    while (slugExists) {
      slug = `${generateSlug(data.title)}-${counter}`
      slugExists = await db.hackathon.findUnique({ where: { slug } })
      counter++
    }

    const hackathon = await db.hackathon.create({
      data: {
        ...hackathonData,
        slug,
        organizationId,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
        status: 'DRAFT',
        tags: tagIds?.length
          ? {
              create: tagIds.map((tagId) => ({ tagId })),
            }
          : undefined,
      },
      include: {
        category: true,
        organization: true,
        tags: { include: { tag: true } },
      },
    })

    return hackathon
  },

  /**
   * Update a hackathon
   */
  async update(id: string, data: UpdateHackathonInput) {
    const { tagIds, ...hackathonData } = data

    // Update tags if provided
    if (tagIds) {
      await db.hackathonTag.deleteMany({ where: { hackathonId: id } })
      if (tagIds.length > 0) {
        await db.hackathonTag.createMany({
          data: tagIds.map((tagId) => ({ hackathonId: id, tagId })),
        })
      }
    }

    return db.hackathon.update({
      where: { id },
      data: {
        ...hackathonData,
        ...(data.startDate && { startDate: new Date(data.startDate) }),
        ...(data.endDate && { endDate: new Date(data.endDate) }),
        ...(data.applicationDeadline && { applicationDeadline: new Date(data.applicationDeadline) }),
      },
      include: {
        category: true,
        organization: true,
        tags: { include: { tag: true } },
      },
    })
  },

  /**
   * Update hackathon status (for admin review workflow)
   */
  async updateStatus(id: string, status: HackathonStatus, adminId?: string) {
    // Build update data (using any to avoid Prisma type imports)
    const updateData: any = {
      status,
      ...(status === 'PUBLISHED' && {
        isPublished: true,
        publishedAt: new Date(),
      }),
    }

    return db.hackathon.update({
      where: { id },
      data: updateData,
    })
  },

  /**
   * Submit hackathon for review
   */
  async submitForReview(id: string) {
    return this.updateStatus(id, 'PENDING_REVIEW')
  },

  /**
   * Delete a hackathon
   */
  async delete(id: string) {
    return db.hackathon.delete({ where: { id } })
  },

  /**
   * Get featured hackathons for homepage
   */
  async getFeatured(limit = 6): Promise<HackathonFeaturedItem[]> {
    const now = new Date()
    const hackathons = await db.hackathon.findMany({
      where: {
        status: 'PUBLISHED',
        isPublished: true,
        isFeatured: true,
        OR: [
          { featuredEndDate: null },
          { featuredEndDate: { gte: now } },
        ],
      },
      orderBy: [{ featuredPriority: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        posterImageUrl: true,
        startDate: true,
        endDate: true,
        applicationDeadline: true,
        format: true,
        city: true,
        country: true,
        isFree: true,
        totalPrizePool: true,
        currency: true,
        category: {
          select: { id: true, name: true, slug: true, color: true },
        },
        organization: {
          select: { id: true, name: true, slug: true, logoUrl: true },
        },
      },
    })

    return hackathons as HackathonFeaturedItem[]
  },

  /**
   * Get upcoming hackathons
   */
  async getUpcoming(limit = 12): Promise<HackathonListItem[]> {
    const now = new Date()
    const hackathons = await db.hackathon.findMany({
      where: {
        status: 'PUBLISHED',
        isPublished: true,
        startDate: { gte: now },
      },
      orderBy: [{ startDate: 'asc' }],
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        posterImageUrl: true,
        startDate: true,
        endDate: true,
        applicationDeadline: true,
        format: true,
        city: true,
        country: true,
        level: true,
        isFree: true,
        isFeatured: true,
        totalPrizePool: true,
        currency: true,
        category: {
          select: { id: true, name: true, slug: true, color: true },
        },
        organization: {
          select: { id: true, name: true, slug: true, logoUrl: true },
        },
        _count: {
          select: { bookmarks: true },
        },
      },
    })

    return hackathons as HackathonListItem[]
  },

  /**
   * Get hackathons by organization
   */
  async getByOrganization(organizationId: string, includeAll = false) {
    return db.hackathon.findMany({
      where: {
        organizationId,
        ...(includeAll ? {} : { status: 'PUBLISHED', isPublished: true }),
      },
      orderBy: [{ createdAt: 'desc' }],
      include: {
        category: true,
        _count: { select: { bookmarks: true } },
      },
    })
  },

  /**
   * Get hackathons pending review (admin)
   */
  async getPendingReview() {
    return db.hackathon.findMany({
      where: { status: 'PENDING_REVIEW' },
      orderBy: [{ createdAt: 'asc' }],
      include: {
        category: true,
        organization: {
          select: { id: true, name: true, slug: true, logoUrl: true, isVerified: true },
        },
      },
    })
  },

  /**
   * Get all hackathons for sitemap
   */
  async getAllForSitemap() {
    return db.hackathon.findMany({
      where: { status: 'PUBLISHED', isPublished: true },
      select: {
        slug: true,
        updatedAt: true,
      },
    })
  },
}
