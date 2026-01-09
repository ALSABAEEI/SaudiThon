"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import { Building2, Mail, Globe, MapPin, Save, Upload, CheckCircle, AlertCircle } from "lucide-react";

interface OrganizationSettings {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string;
  isVerified: boolean;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
}

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [settings, setSettings] = useState<OrganizationSettings>({
    id: "",
    name: "",
    slug: "",
    description: "",
    logoUrl: null,
    websiteUrl: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "Saudi Arabia",
    isVerified: false,
    verificationStatus: "PENDING",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      // In production, this would fetch from the API
      // Mock data for demonstration
      setSettings({
        id: "org-1",
        name: "Saudi Tech Organization",
        slug: "saudi-tech-org",
        description: "Leading technology organization focused on innovation in Saudi Arabia",
        logoUrl: null,
        websiteUrl: "https://sauditch.org",
        email: "contact@sauditech.org",
        phone: "+966 12 345 6789",
        address: "King Fahd Road",
        city: "Riyadh",
        country: "Saudi Arabia",
        isVerified: false,
        verificationStatus: "PENDING",
      });
    } catch (err) {
      setError("Failed to load organization settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      // In production, this would save to the API
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess("Settings saved successfully");
    } catch (err) {
      setError("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestVerification = async () => {
    try {
      // In production, this would send a verification request
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSettings((prev) => ({ ...prev, verificationStatus: "PENDING" }));
      setSuccess("Verification request submitted");
    } catch (err) {
      setError("Failed to submit verification request");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Organization Settings</h1>
        <p className="text-muted-foreground">
          Manage your organization&apos;s profile and settings
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 rounded-lg bg-emerald-500/10 text-emerald-600">
          {success}
        </div>
      )}

      {/* Verification Status */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {settings.isVerified ? (
                <>
                  <div className="p-3 rounded-full bg-emerald-500/10">
                    <CheckCircle className="h-6 w-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-medium">Verified Organization</p>
                    <p className="text-sm text-muted-foreground">
                      Your organization has been verified
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-full bg-amber-500/10">
                    <AlertCircle className="h-6 w-6 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-medium">Verification Pending</p>
                    <p className="text-sm text-muted-foreground">
                      Your organization is awaiting verification
                    </p>
                  </div>
                </>
              )}
            </div>
            {!settings.isVerified &&
              settings.verificationStatus !== "PENDING" && (
                <Button onClick={handleRequestVerification}>
                  Request Verification
                </Button>
              )}
            {settings.verificationStatus === "PENDING" && (
              <Badge variant="outline" className="bg-amber-500/10 text-amber-600">
                Pending Review
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSave}>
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
                    Organization Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    name="name"
                    value={settings.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    URL Slug
                  </label>
                  <div className="flex items-center">
                    <span className="px-3 py-2 bg-muted rounded-l-md border border-r-0 text-sm text-muted-foreground">
                      saudithon.com/org/
                    </span>
                    <Input
                      name="slug"
                      value={settings.slug}
                      onChange={handleChange}
                      className="rounded-l-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={settings.description || ""}
                    onChange={handleChange}
                    rows={4}
                    className="w-full rounded-md border border-input px-3 py-2 text-sm"
                    placeholder="Tell us about your organization..."
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Contact Information</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        name="email"
                        value={settings.email || ""}
                        onChange={handleChange}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Phone
                    </label>
                    <Input
                      name="phone"
                      value={settings.phone || ""}
                      onChange={handleChange}
                      placeholder="+966 XX XXX XXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="url"
                      name="websiteUrl"
                      value={settings.websiteUrl || ""}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Location</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      name="address"
                      value={settings.address || ""}
                      onChange={handleChange}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      City
                    </label>
                    <Input
                      name="city"
                      value={settings.city || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Country
                    </label>
                    <Input
                      name="country"
                      value={settings.country}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Logo */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Organization Logo</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center">
                  {settings.logoUrl ? (
                    <img
                      src={settings.logoUrl}
                      alt={settings.name}
                      className="h-32 w-32 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="h-32 w-32 rounded-lg bg-muted flex items-center justify-center">
                      <Building2 className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <Button variant="outline" className="mt-4">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Recommended: 400x400px, PNG or JPG
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <Card>
              <CardContent className="p-6">
                <Button type="submit" className="w-full" disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-destructive/50">
              <CardHeader>
                <h2 className="text-lg font-semibold text-destructive">
                  Danger Zone
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Once you delete your organization, there is no going back. All
                  hackathons and data will be permanently deleted.
                </p>
                <Button variant="outline" className="w-full text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
                  Delete Organization
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
