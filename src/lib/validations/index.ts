import { z } from 'zod'

// Define enum types locally (Prisma 7+ changed export structure)
const HackathonStatus = {
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  PUBLISHED: 'PUBLISHED',
  CLOSED: 'CLOSED',
  ARCHIVED: 'ARCHIVED',
} as const

const HackathonLevel = {
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
  ALL_LEVELS: 'ALL_LEVELS',
} as const

const HackathonFormat = {
  IN_PERSON: 'IN_PERSON',
  ONLINE: 'ONLINE',
  HYBRID: 'HYBRID',
} as const

const UserRole = {
  USER: 'USER',
  ORG: 'ORG',
  ADMIN: 'ADMIN',
} as const

// ============================================
// AUTH SCHEMAS
// ============================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

// ============================================
// USER SCHEMAS
// ============================================

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  image: z.string().url().optional(),
  preferences: z.object({
    categories: z.array(z.string()).optional(),
    countries: z.array(z.string()).optional(),
    formats: z.array(z.nativeEnum(HackathonFormat)).optional(),
  }).optional(),
})

// ============================================
// ORGANIZATION SCHEMAS
// ============================================

export const createOrganizationSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters').max(100),
  description: z.string().max(2000).optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  socialLinks: z.object({
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
    github: z.string().optional(),
  }).optional(),
})

export const updateOrganizationSchema = createOrganizationSchema.partial()

// ============================================
// HACKATHON SCHEMAS
// ============================================

const createHackathonBaseSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  shortDescription: z.string().min(10).max(500),
  fullDescription: z.string().min(50, 'Description must be at least 50 characters'),
  categoryId: z.string().cuid(),
  
  // Dates
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  applicationDeadline: z.string().datetime().optional(),
  
  // Location
  format: z.nativeEnum(HackathonFormat),
  venue: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Saudi Arabia'),
  timezone: z.string().default('Asia/Riyadh'),
  virtualPlatformUrl: z.string().url().optional().or(z.literal('')),
  
  // Details
  level: z.nativeEnum(HackathonLevel).default(HackathonLevel.ALL_LEVELS),
  maxParticipants: z.number().int().positive().optional(),
  teamSizeMin: z.number().int().positive().default(1),
  teamSizeMax: z.number().int().positive().default(5),
  
  // Fees & prizes
  isFree: z.boolean().default(true),
  registrationFee: z.number().positive().optional(),
  currency: z.string().default('SAR'),
  totalPrizePool: z.number().positive().optional(),
  prizes: z.array(z.object({
    place: z.number().int().positive(),
    amount: z.number().positive(),
    description: z.string().optional(),
  })).optional(),
  
  // Media
  posterImageUrl: z.string().url().optional(),
  bannerImageUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional().or(z.literal('')),
  
  // External links
  websiteUrl: z.string().url().optional().or(z.literal('')),
  registrationUrl: z.string().url().optional().or(z.literal('')),
  rulesUrl: z.string().url().optional().or(z.literal('')),
  
  // SEO
  metaTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  
  // Requirements
  requirements: z.array(z.string()).optional(),
  eligibility: z.string().optional(),
  
  // Contact
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  
  // Tags
  tagIds: z.array(z.string().cuid()).optional(),
})

const createHackathonWithRefine = createHackathonBaseSchema.refine((data) => new Date(data.endDate) > new Date(data.startDate), {
  message: 'End date must be after start date',
  path: ['endDate'],
})

export const createHackathonSchema = createHackathonWithRefine

export const updateHackathonSchema = createHackathonBaseSchema.partial()

export const updateHackathonStatusSchema = z.object({
  status: z.nativeEnum(HackathonStatus),
})

// ============================================
// SEARCH & FILTER SCHEMAS
// ============================================

export const hackathonFiltersSchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().cuid().optional(),
  categories: z.array(z.string()).optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  format: z.nativeEnum(HackathonFormat).optional(),
  formats: z.array(z.nativeEnum(HackathonFormat)).optional(),
  level: z.nativeEnum(HackathonLevel).optional(),
  isFree: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  startDateFrom: z.string().datetime().optional(),
  startDateTo: z.string().datetime().optional(),
  status: z.nativeEnum(HackathonStatus).optional(),
  organizationId: z.string().cuid().optional(),
  
  // Pagination
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(12),
  
  // Sorting
  sortBy: z.enum(['newest', 'deadline', 'startDate', 'featured', 'popular']).default('newest'),
})

// ============================================
// SUBSCRIPTION ALERT SCHEMAS
// ============================================

export const createSubscriptionAlertSchema = z.object({
  name: z.string().max(100).optional(),
  filters: z.object({
    categories: z.array(z.string()).optional(),
    countries: z.array(z.string()).optional(),
    formats: z.array(z.nativeEnum(HackathonFormat)).optional(),
    isFree: z.boolean().optional(),
  }),
  channels: z.array(z.enum(['EMAIL', 'WHATSAPP', 'TELEGRAM', 'PUSH'])).default(['EMAIL']),
  frequency: z.enum(['IMMEDIATE', 'DAILY', 'WEEKLY']).default('IMMEDIATE'),
})

// ============================================
// TYPE EXPORTS
// ============================================

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>
export type CreateHackathonInput = z.infer<typeof createHackathonSchema>
export type UpdateHackathonInput = z.infer<typeof updateHackathonSchema>
export type HackathonFilters = z.infer<typeof hackathonFiltersSchema>
export type CreateSubscriptionAlertInput = z.infer<typeof createSubscriptionAlertSchema>
