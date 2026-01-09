'use client'

import Link from 'next/link'
import Image from 'next/image'
import { 
  Calendar, 
  MapPin, 
  Users, 
  Trophy,
  Clock,
  Bookmark,
  Globe,
  Building2,
} from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  formatDateRange, 
  getDeadlineStatus, 
  formatCurrency,
  cn,
} from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
  color?: string | null
}

interface Organization {
  id: string
  name: string
  slug?: string
  logo?: string | null
  logoUrl?: string | null
  isVerified?: boolean
}

interface HackathonCardProps {
  hackathon: {
    id: string
    title: string
    slug: string
    shortDescription: string | null
    posterImageUrl?: string | null
    bannerUrl?: string | null
    startDate: Date | string
    endDate: Date | string
    applicationDeadline?: Date | string | null
    registrationDeadline?: Date | string | null
    format: string
    city?: string | null
    country?: string
    level?: string
    isFree?: boolean
    isFeatured?: boolean
    totalPrizePool?: number | null
    prizePool?: number | null
    currency?: string
    category?: Category | null
    categories?: Category[]
    organization: Organization
    _count?: {
      bookmarks?: number
    }
  }
  isBookmarked?: boolean
  onBookmarkToggle?: (hackathonId: string) => void
  showBookmark?: boolean
}

export function HackathonCard({ 
  hackathon, 
  isBookmarked = false,
  onBookmarkToggle,
  showBookmark = true,
}: HackathonCardProps) {
  const deadline = hackathon.applicationDeadline || hackathon.registrationDeadline || null
  const deadlineStatus = getDeadlineStatus(deadline)
  const country = hackathon.country || 'Saudi Arabia'
  const location = hackathon.format === 'ONLINE' 
    ? 'Online' 
    : `${hackathon.city || ''}${hackathon.city ? ', ' : ''}${country}`

  const formatIcon = hackathon.format === 'ONLINE' ? Globe : 
                     hackathon.format === 'HYBRID' ? Building2 : MapPin

  const FormatIcon = formatIcon
  
  // Handle both single category and categories array
  const displayCategory = hackathon.category || (hackathon.categories && hackathon.categories[0])
  
  // Handle both poster and banner images
  const imageUrl = hackathon.posterImageUrl || hackathon.bannerUrl
  
  // Handle both totalPrizePool and prizePool
  const prizeAmount = hackathon.totalPrizePool || hackathon.prizePool
  
  // Handle both logo and logoUrl
  const orgLogo = hackathon.organization.logoUrl || hackathon.organization.logo

  return (
    <Card className={cn(
      "group overflow-hidden transition-all hover:shadow-lg",
      hackathon.isFeatured && "ring-2 ring-yellow-400"
    )}>
      {/* Image */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={hackathon.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div 
            className="flex h-full items-center justify-center"
            style={{ backgroundColor: displayCategory?.color || '#6366F1' }}
          >
            <span className="text-4xl font-bold text-white/80">
              {hackathon.title.charAt(0)}
            </span>
          </div>
        )}
        
        {/* Featured Badge */}
        {hackathon.isFeatured && (
          <div className="absolute left-2 top-2">
            <Badge className="bg-yellow-500 text-yellow-950">
              ⭐ Featured
            </Badge>
          </div>
        )}
        
        {/* Category Badge */}
        {displayCategory && (
          <div className="absolute right-2 top-2">
            <Badge 
              variant="secondary"
              style={{ 
                backgroundColor: displayCategory.color || undefined,
                color: displayCategory.color ? 'white' : undefined,
              }}
            >
              {displayCategory.name}
            </Badge>
          </div>
        )}
        
        {/* Bookmark Button */}
        {showBookmark && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute bottom-2 right-2 h-8 w-8 bg-white/80 hover:bg-white"
            onClick={(e) => {
              e.preventDefault()
              onBookmarkToggle?.(hackathon.id)
            }}
          >
            <Bookmark 
              className={cn(
                "h-4 w-4",
                isBookmarked && "fill-primary text-primary"
              )} 
            />
          </Button>
        )}
      </div>

      <CardContent className="p-4">
        {/* Organization */}
        <div className="mb-2 flex items-center gap-2">
          {orgLogo ? (
            <Image
              src={orgLogo}
              alt={hackathon.organization.name}
              width={20}
              height={20}
              className="rounded-full"
            />
          ) : (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
              {hackathon.organization.name.charAt(0)}
            </div>
          )}
          <span className="text-sm text-muted-foreground truncate">
            {hackathon.organization.name}
          </span>
          {hackathon.organization.isVerified && (
            <span className="text-blue-500 text-xs">✓</span>
          )}
        </div>

        {/* Title */}
        <Link href={`/hackathons/${hackathon.slug}`}>
          <h3 className="mb-2 line-clamp-2 font-semibold leading-tight hover:text-primary">
            {hackathon.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
          {hackathon.shortDescription}
        </p>

        {/* Meta Info */}
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {formatDateRange(hackathon.startDate, hackathon.endDate)}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <FormatIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{location}</span>
          </div>
          
          {prizeAmount && (
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 shrink-0 text-yellow-500" />
              <span className="font-medium text-foreground">
                {formatCurrency(Number(prizeAmount), hackathon.currency)}
              </span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t p-4">
        {/* Deadline */}
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          <Badge variant={
            deadlineStatus.variant === 'destructive' ? 'destructive' :
            deadlineStatus.variant === 'warning' ? 'warning' :
            deadlineStatus.variant === 'success' ? 'success' : 'secondary'
          }>
            {deadlineStatus.label}
          </Badge>
        </div>
        
        {/* Level or Free Badge */}
        {hackathon.level ? (
          <Badge variant="outline">
            {hackathon.level.replace('_', ' ')}
          </Badge>
        ) : (
          <Badge variant={hackathon.isFree ? 'success' : 'outline'}>
            {hackathon.isFree ? 'Free' : 'Paid'}
          </Badge>
        )}
      </CardFooter>
    </Card>
  )
}
