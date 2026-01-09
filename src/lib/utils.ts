import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import slugify from 'slugify'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  })
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateRange(start: Date | string, end: Date | string): string {
  const startDate = new Date(start)
  const endDate = new Date(end)
  
  const startFormatted = formatDateShort(startDate)
  const endFormatted = formatDate(endDate)
  
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${startDate.getDate()} - ${endFormatted}`
  }
  
  return `${startFormatted} - ${endFormatted}`
}

export function getDaysUntil(date: Date | string): number {
  const targetDate = new Date(date)
  const today = new Date()
  const diffTime = targetDate.getTime() - today.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export function getDeadlineStatus(deadline: Date | string | null): {
  label: string
  variant: 'default' | 'warning' | 'destructive' | 'success'
} {
  if (!deadline) {
    return { label: 'Open', variant: 'success' }
  }
  
  const days = getDaysUntil(deadline)
  
  if (days < 0) {
    return { label: 'Closed', variant: 'destructive' }
  }
  if (days === 0) {
    return { label: 'Last day!', variant: 'destructive' }
  }
  if (days <= 3) {
    return { label: `${days} days left`, variant: 'destructive' }
  }
  if (days <= 7) {
    return { label: `${days} days left`, variant: 'warning' }
  }
  
  return { label: `${days} days left`, variant: 'default' }
}

export function formatCurrency(amount: number, currency = 'SAR'): string {
  return new Intl.NumberFormat('en-SA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function absoluteUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_APP_URL}${path}`
}
