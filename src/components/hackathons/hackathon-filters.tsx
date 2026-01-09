'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Define types locally
type HackathonFormat = 'IN_PERSON' | 'ONLINE' | 'HYBRID'

interface Category {
  id: string
  name: string
  slug: string
  color?: string | null
  _count?: { hackathons: number }
}

interface HackathonFiltersProps {
  categories: Category[]
  cities?: string[]
  initialFilters?: {
    search?: string
    categories?: string[]
    format?: HackathonFormat
    isFree?: boolean
    country?: string
  }
}

const formatOptions: { value: HackathonFormat; label: string }[] = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'IN_PERSON', label: 'In-Person' },
  { value: 'HYBRID', label: 'Hybrid' },
]

const countryOptions = [
  'Saudi Arabia',
  'UAE',
  'Qatar',
  'Kuwait',
  'Bahrain',
  'Oman',
]

export function HackathonFilters({ categories, cities = [], initialFilters }: HackathonFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [showFilters, setShowFilters] = useState(false)
  const t = useTranslations('hackathons.filters')
  const tCommon = useTranslations('common')
  
  const [search, setSearch] = useState(initialFilters?.search || '')
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialFilters?.categories || []
  )
  const [selectedFormat, setSelectedFormat] = useState<HackathonFormat | undefined>(
    initialFilters?.format
  )
  const [isFree, setIsFree] = useState<boolean | undefined>(initialFilters?.isFree)
  const [selectedCountry, setSelectedCountry] = useState(initialFilters?.country || '')

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (search) {
      params.set('search', search)
    } else {
      params.delete('search')
    }
    
    if (selectedCategories.length > 0) {
      params.set('categories', selectedCategories.join(','))
    } else {
      params.delete('categories')
    }
    
    if (selectedFormat) {
      params.set('format', selectedFormat)
    } else {
      params.delete('format')
    }
    
    if (typeof isFree === 'boolean') {
      params.set('isFree', String(isFree))
    } else {
      params.delete('isFree')
    }
    
    if (selectedCountry) {
      params.set('country', selectedCountry)
    } else {
      params.delete('country')
    }
    
    // Reset to page 1 when filters change
    params.delete('page')
    
    startTransition(() => {
      router.push(`/hackathons?${params.toString()}`)
    })
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedCategories([])
    setSelectedFormat(undefined)
    setIsFree(undefined)
    setSelectedCountry('')
    
    startTransition(() => {
      router.push('/hackathons')
    })
  }

  const activeFilterCount = [
    selectedCategories.length > 0,
    selectedFormat,
    typeof isFree === 'boolean',
    selectedCountry,
  ].filter(Boolean).length

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground rtl:left-auto rtl:right-3" />
          <Input
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            className="ps-10"
          />
        </div>
        <Button onClick={applyFilters} disabled={isPending}>
          {tCommon('search')}
        </Button>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="relative"
        >
          <SlidersHorizontal className="h-4 w-4 me-2" />
          {tCommon('filter')}
          {activeFilterCount > 0 && (
            <Badge className="ms-2 h-5 w-5 rounded-full p-0 text-xs">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="rounded-lg border bg-card p-4 space-y-4">
          {/* Categories */}
          <div>
            <label className="text-sm font-medium mb-2 block">{t('category')}</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategories.includes(category.id) ? 'default' : 'outline'}
                  className={cn(
                    "cursor-pointer transition-colors",
                    selectedCategories.includes(category.id) && category.color && 
                    `bg-[${category.color}]`
                  )}
                  onClick={() => {
                    setSelectedCategories((prev) =>
                      prev.includes(category.id)
                        ? prev.filter((id) => id !== category.id)
                        : [...prev, category.id]
                    )
                  }}
                >
                  {category.name}
                  {category._count && (
                    <span className="ms-1 text-xs opacity-70">
                      ({category._count.hackathons})
                    </span>
                  )}
                </Badge>
              ))}
            </div>
          </div>

          {/* Format */}
          <div>
            <label className="text-sm font-medium mb-2 block">{t('format')}</label>
            <div className="flex flex-wrap gap-2">
              {formatOptions.map((option) => (
                <Badge
                  key={option.value}
                  variant={selectedFormat === option.value ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedFormat(
                      selectedFormat === option.value ? undefined : option.value
                    )
                  }}
                >
                  {option.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Country */}
          <div>
            <label className="text-sm font-medium mb-2 block">{t('city')}</label>
            <div className="flex flex-wrap gap-2">
              {countryOptions.map((country) => (
                <Badge
                  key={country}
                  variant={selectedCountry === country ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedCountry(selectedCountry === country ? '' : country)
                  }}
                >
                  {country}
                </Badge>
              ))}
            </div>
          </div>

          {/* Price */}
          <div>
            <label className="text-sm font-medium mb-2 block">{tCommon('all')}</label>
            <div className="flex gap-2">
              <Badge
                variant={isFree === true ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setIsFree(isFree === true ? undefined : true)}
              >
                {tCommon('free')}
              </Badge>
              <Badge
                variant={isFree === false ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setIsFree(isFree === false ? undefined : false)}
              >
                {tCommon('paid')}
              </Badge>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button variant="ghost" onClick={clearFilters}>
              {t('clearFilters')}
            </Button>
            <Button onClick={applyFilters} disabled={isPending}>
              {tCommon('apply')}
            </Button>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {selectedCategories.map((catId) => {
            const cat = categories.find((c) => c.id === catId)
            return cat ? (
              <Badge key={catId} variant="secondary" className="gap-1">
                {cat.name}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() =>
                    setSelectedCategories((prev) => prev.filter((id) => id !== catId))
                  }
                />
              </Badge>
            ) : null
          })}
          {selectedFormat && (
            <Badge variant="secondary" className="gap-1">
              {formatOptions.find((f) => f.value === selectedFormat)?.label}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setSelectedFormat(undefined)}
              />
            </Badge>
          )}
          {selectedCountry && (
            <Badge variant="secondary" className="gap-1">
              {selectedCountry}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setSelectedCountry('')}
              />
            </Badge>
          )}
          {typeof isFree === 'boolean' && (
            <Badge variant="secondary" className="gap-1">
              {isFree ? 'Free' : 'Paid'}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setIsFree(undefined)}
              />
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}
