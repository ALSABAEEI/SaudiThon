import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'

// ============================================
// Category Service
// ============================================

export const categoryService = {
  /**
   * Get all categories
   */
  async getAll() {
    return db.category.findMany({
      orderBy: [{ name: 'asc' }],
      include: {
        _count: {
          select: { hackathons: true },
        },
      },
    })
  },

  /**
   * Get category by slug
   */
  async getBySlug(slug: string) {
    return db.category.findUnique({
      where: { slug },
    })
  },

  /**
   * Create a new category (admin only)
   */
  async create(data: { name: string; description?: string; icon?: string; color?: string }) {
    const slug = generateSlug(data.name)
    return db.category.create({
      data: {
        ...data,
        slug,
      },
    })
  },

  /**
   * Update a category (admin only)
   */
  async update(id: string, data: { name?: string; description?: string; icon?: string; color?: string }) {
    return db.category.update({
      where: { id },
      data,
    })
  },

  /**
   * Delete a category (admin only)
   */
  async delete(id: string) {
    return db.category.delete({ where: { id } })
  },

  /**
   * Seed default categories
   */
  async seedDefaults() {
    const defaultCategories = [
      { name: 'Artificial Intelligence', icon: 'brain', color: '#8B5CF6' },
      { name: 'Cybersecurity', icon: 'shield', color: '#EF4444' },
      { name: 'FinTech', icon: 'credit-card', color: '#10B981' },
      { name: 'HealthTech', icon: 'heart', color: '#F43F5E' },
      { name: 'EdTech', icon: 'graduation-cap', color: '#3B82F6' },
      { name: 'Gaming', icon: 'gamepad-2', color: '#F97316' },
      { name: 'Sustainability', icon: 'leaf', color: '#22C55E' },
      { name: 'Smart Cities', icon: 'building-2', color: '#6366F1' },
      { name: 'E-Commerce', icon: 'shopping-cart', color: '#EC4899' },
      { name: 'Social Impact', icon: 'users', color: '#14B8A6' },
      { name: 'Web3 & Blockchain', icon: 'coins', color: '#F59E0B' },
      { name: 'General', icon: 'code', color: '#64748B' },
    ]

    for (const category of defaultCategories) {
      const slug = generateSlug(category.name)
      await db.category.upsert({
        where: { slug },
        update: {},
        create: {
          ...category,
          slug,
        },
      })
    }
  },
}

// ============================================
// Tag Service
// ============================================

export const tagService = {
  /**
   * Get all tags
   */
  async getAll() {
    return db.tag.findMany({
      orderBy: [{ name: 'asc' }],
      include: {
        _count: {
          select: { hackathons: true },
        },
      },
    })
  },

  /**
   * Get popular tags
   */
  async getPopular(limit = 20) {
    return db.tag.findMany({
      orderBy: {
        hackathons: { _count: 'desc' },
      },
      take: limit,
      include: {
        _count: {
          select: { hackathons: true },
        },
      },
    })
  },

  /**
   * Find or create tag
   */
  async findOrCreate(name: string) {
    const slug = generateSlug(name)
    return db.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    })
  },

  /**
   * Search tags by name
   */
  async search(query: string) {
    return db.tag.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
      },
      take: 10,
    })
  },
}
