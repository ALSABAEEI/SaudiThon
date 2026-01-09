import { db } from '@/lib/db'

// ============================================
// Bookmark Service
// ============================================

export const bookmarkService = {
  /**
   * Toggle bookmark for a hackathon
   */
  async toggle(userId: string, hackathonId: string) {
    const existing = await db.userBookmark.findUnique({
      where: {
        userId_hackathonId: { userId, hackathonId },
      },
    })

    if (existing) {
      await db.userBookmark.delete({
        where: { id: existing.id },
      })

      // Update denormalized count
      await db.hackathon.update({
        where: { id: hackathonId },
        data: { bookmarkCount: { decrement: 1 } },
      })

      return { bookmarked: false }
    }

    await db.userBookmark.create({
      data: { userId, hackathonId },
    })

    // Update denormalized count
    await db.hackathon.update({
      where: { id: hackathonId },
      data: { bookmarkCount: { increment: 1 } },
    })

    return { bookmarked: true }
  },

  /**
   * Check if user has bookmarked a hackathon
   */
  async isBookmarked(userId: string, hackathonId: string) {
    const bookmark = await db.userBookmark.findUnique({
      where: {
        userId_hackathonId: { userId, hackathonId },
      },
    })
    return !!bookmark
  },

  /**
   * Get all bookmarks for a user
   */
  async getByUserId(userId: string) {
    return db.userBookmark.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }],
      include: {
        hackathon: {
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
            category: {
              select: { id: true, name: true, slug: true, color: true },
            },
            organization: {
              select: { id: true, name: true, slug: true, logoUrl: true },
            },
          },
        },
      },
    })
  },

  /**
   * Get bookmark IDs for user (for quick lookup)
   */
  async getBookmarkIds(userId: string) {
    const bookmarks = await db.userBookmark.findMany({
      where: { userId },
      select: { hackathonId: true },
    })
    return bookmarks.map((b: { hackathonId: string }) => b.hackathonId)
  },
}
