"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import { ArrowLeft, Save, Eye, Send } from "lucide-react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface HackathonFormProps {
  categories: Category[];
  initialData?: {
    id?: string;
    title: string;
    slug: string;
    shortDescription: string;
    fullDescription: string;
    categoryId: string;
    startDate: string;
    endDate: string;
    applicationDeadline: string;
    format: string;
    level: string;
    venue?: string;
    city?: string;
    country: string;
    maxParticipants?: number;
    teamSizeMin?: number;
    teamSizeMax?: number;
    isFree: boolean;
    registrationFee?: number;
    currency: string;
    totalPrizePool?: number;
    websiteUrl?: string;
    registrationUrl?: string;
    contactEmail?: string;
    status: string;
  };
}

const formatOptions = [
  { value: "IN_PERSON", label: "In-Person" },
  { value: "ONLINE", label: "Online" },
  { value: "HYBRID", label: "Hybrid" },
];

const levelOptions = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "ALL_LEVELS", label: "All Levels" },
];

export default function HackathonForm({ categories, initialData }: HackathonFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!initialData?.id;

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    shortDescription: initialData?.shortDescription || "",
    fullDescription: initialData?.fullDescription || "",
    categoryId: initialData?.categoryId || "",
    startDate: initialData?.startDate || "",
    endDate: initialData?.endDate || "",
    applicationDeadline: initialData?.applicationDeadline || "",
    format: initialData?.format || "IN_PERSON",
    level: initialData?.level || "ALL_LEVELS",
    venue: initialData?.venue || "",
    city: initialData?.city || "",
    country: initialData?.country || "Saudi Arabia",
    maxParticipants: initialData?.maxParticipants || "",
    teamSizeMin: initialData?.teamSizeMin || 1,
    teamSizeMax: initialData?.teamSizeMax || 5,
    isFree: initialData?.isFree ?? true,
    registrationFee: initialData?.registrationFee || "",
    currency: initialData?.currency || "SAR",
    totalPrizePool: initialData?.totalPrizePool || "",
    websiteUrl: initialData?.websiteUrl || "",
    registrationUrl: initialData?.registrationUrl || "",
    contactEmail: initialData?.contactEmail || "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.shortDescription.trim())
      newErrors.shortDescription = "Short description is required";
    if (!formData.fullDescription.trim())
      newErrors.fullDescription = "Full description is required";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";
    if (!formData.startDate) newErrors.startDate = "Start date is required";
    if (!formData.endDate) newErrors.endDate = "End date is required";
    if (!formData.applicationDeadline)
      newErrors.applicationDeadline = "Application deadline is required";

    if (formData.startDate && formData.endDate) {
      if (new Date(formData.startDate) > new Date(formData.endDate)) {
        newErrors.endDate = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (status: "DRAFT" | "PENDING_REVIEW") => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const url = isEditing
        ? `/api/hackathons/${initialData.id}`
        : "/api/hackathons";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          status,
          maxParticipants: formData.maxParticipants
            ? Number(formData.maxParticipants)
            : null,
          totalPrizePool: formData.totalPrizePool
            ? Number(formData.totalPrizePool)
            : null,
          registrationFee: formData.registrationFee
            ? Number(formData.registrationFee)
            : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save hackathon");
      }

      router.push("/dashboard/hackathons");
      router.refresh();
    } catch (error) {
      console.error(error);
      setErrors({ form: (error as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/hackathons">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">
              {isEditing ? "Edit Hackathon" : "Create Hackathon"}
            </h1>
            <p className="text-muted-foreground">
              {isEditing
                ? "Update your hackathon details"
                : "Fill in the details to create a new hackathon"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => handleSubmit("DRAFT")}
            disabled={isLoading}
          >
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={() => handleSubmit("PENDING_REVIEW")} disabled={isLoading}>
            <Send className="h-4 w-4 mr-2" />
            Submit for Review
          </Button>
        </div>
      </div>

      {errors.form && (
        <div className="p-4 rounded-lg bg-destructive/10 text-destructive">
          {errors.form}
        </div>
      )}

      {/* Form */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Basic Information</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Title <span className="text-destructive">*</span>
                </label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Saudi AI Hackathon 2026"
                  className={errors.title ? "border-destructive" : ""}
                />
                {errors.title && (
                  <p className="text-sm text-destructive mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Short Description <span className="text-destructive">*</span>
                </label>
                <textarea
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  placeholder="A brief description (max 200 characters)"
                  maxLength={200}
                  rows={2}
                  className={`w-full rounded-md border px-3 py-2 text-sm ${
                    errors.shortDescription ? "border-destructive" : "border-input"
                  }`}
                />
                {errors.shortDescription && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.shortDescription}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Full Description <span className="text-destructive">*</span>
                </label>
                <textarea
                  name="fullDescription"
                  value={formData.fullDescription}
                  onChange={handleChange}
                  placeholder="Detailed description of your hackathon..."
                  rows={6}
                  className={`w-full rounded-md border px-3 py-2 text-sm ${
                    errors.fullDescription ? "border-destructive" : "border-input"
                  }`}
                />
                {errors.fullDescription && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.fullDescription}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Category <span className="text-destructive">*</span>
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className={`w-full rounded-md border px-3 py-2 text-sm ${
                      errors.categoryId ? "border-destructive" : "border-input"
                    }`}
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.categoryId}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Level</label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full rounded-md border border-input px-3 py-2 text-sm"
                  >
                    {levelOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Dates & Timeline</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Start Date <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className={errors.startDate ? "border-destructive" : ""}
                  />
                  {errors.startDate && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.startDate}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    End Date <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    className={errors.endDate ? "border-destructive" : ""}
                  />
                  {errors.endDate && (
                    <p className="text-sm text-destructive mt-1">{errors.endDate}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Application Deadline <span className="text-destructive">*</span>
                </label>
                <Input
                  type="datetime-local"
                  name="applicationDeadline"
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                  className={errors.applicationDeadline ? "border-destructive" : ""}
                />
                {errors.applicationDeadline && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.applicationDeadline}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Location & Format</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Format</label>
                <div className="flex gap-2">
                  {formatOptions.map((opt) => (
                    <Badge
                      key={opt.value}
                      variant={formData.format === opt.value ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, format: opt.value }))
                      }
                    >
                      {opt.label}
                    </Badge>
                  ))}
                </div>
              </div>

              {formData.format !== "ONLINE" && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Venue</label>
                    <Input
                      name="venue"
                      value={formData.venue}
                      onChange={handleChange}
                      placeholder="e.g., King Abdulaziz Convention Center"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">City</label>
                      <Input
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="e.g., Riyadh"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Country
                      </label>
                      <Input
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Participation */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Participation</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Max Participants
                </label>
                <Input
                  type="number"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  placeholder="Leave empty for unlimited"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Min Team Size
                  </label>
                  <Input
                    type="number"
                    name="teamSizeMin"
                    value={formData.teamSizeMin}
                    onChange={handleChange}
                    min={1}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Max Team Size
                  </label>
                  <Input
                    type="number"
                    name="teamSizeMax"
                    value={formData.teamSizeMax}
                    onChange={handleChange}
                    min={1}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isFree"
                  name="isFree"
                  checked={formData.isFree}
                  onChange={handleChange}
                  className="rounded"
                />
                <label htmlFor="isFree" className="text-sm">
                  Free to participate
                </label>
              </div>

              {!formData.isFree && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Registration Fee
                    </label>
                    <Input
                      type="number"
                      name="registrationFee"
                      value={formData.registrationFee}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Currency
                    </label>
                    <Input
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Prizes */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Prizes</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Total Prize Pool ({formData.currency})
                </label>
                <Input
                  type="number"
                  name="totalPrizePool"
                  value={formData.totalPrizePool}
                  onChange={handleChange}
                  placeholder="e.g., 100000"
                />
              </div>
            </CardContent>
          </Card>

          {/* Links */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Links & Contact</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Website URL
                </label>
                <Input
                  type="url"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Registration URL
                </label>
                <Input
                  type="url"
                  name="registrationUrl"
                  value={formData.registrationUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Contact Email
                </label>
                <Input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  placeholder="contact@example.com"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
