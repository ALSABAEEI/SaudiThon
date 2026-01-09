"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import { Save, Globe, Mail, Shield, Database, Bell, Palette } from "lucide-react";

export default function AdminSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const [settings, setSettings] = useState({
    // General
    siteName: "SaudiThon",
    siteDescription: "Discover hackathons and tech competitions across Saudi Arabia",
    contactEmail: "contact@saudithon.com",
    supportEmail: "support@saudithon.com",
    
    // Features
    enableRegistration: true,
    enableOAuth: true,
    requireEmailVerification: true,
    autoApproveVerifiedOrgs: false,
    
    // Moderation
    requireHackathonApproval: true,
    minDaysBeforeDeadline: 7,
    maxHackathonsPerOrg: 10,
    
    // Email
    sendWelcomeEmail: true,
    sendHackathonAlerts: true,
    sendWeeklyDigest: true,
    
    // Maintenance
    maintenanceMode: false,
    maintenanceMessage: "We're currently performing scheduled maintenance.",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSuccess("");

    try {
      // In production, this would save to the API/database
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess("Settings saved successfully");
    } catch (error) {
      console.error("Failed to save settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Configure platform settings and preferences
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="p-4 rounded-lg bg-emerald-500/10 text-emerald-600">
          {success}
        </div>
      )}

      <div className="grid gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">General Settings</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Site Name
                </label>
                <Input
                  name="siteName"
                  value={settings.siteName}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Contact Email
                </label>
                <Input
                  type="email"
                  name="contactEmail"
                  value={settings.contactEmail}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                Site Description
              </label>
              <textarea
                name="siteDescription"
                value={settings.siteDescription}
                onChange={handleChange}
                rows={2}
                className="w-full rounded-md border border-input px-3 py-2 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Registration & Auth */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Registration & Authentication</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="enableRegistration"
                  checked={settings.enableRegistration}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Enable User Registration</span>
                  <p className="text-sm text-muted-foreground">
                    Allow new users to create accounts
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="enableOAuth"
                  checked={settings.enableOAuth}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Enable OAuth Login</span>
                  <p className="text-sm text-muted-foreground">
                    Allow login with Google and GitHub
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="requireEmailVerification"
                  checked={settings.requireEmailVerification}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Require Email Verification</span>
                  <p className="text-sm text-muted-foreground">
                    Users must verify email before full access
                  </p>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Moderation Settings */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Moderation</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="requireHackathonApproval"
                  checked={settings.requireHackathonApproval}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Require Hackathon Approval</span>
                  <p className="text-sm text-muted-foreground">
                    All hackathons must be reviewed before publishing
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="autoApproveVerifiedOrgs"
                  checked={settings.autoApproveVerifiedOrgs}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Auto-approve Verified Organizations</span>
                  <p className="text-sm text-muted-foreground">
                    Hackathons from verified orgs are published automatically
                  </p>
                </div>
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Min Days Before Deadline
                </label>
                <Input
                  type="number"
                  name="minDaysBeforeDeadline"
                  value={settings.minDaysBeforeDeadline}
                  onChange={handleChange}
                  min={1}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum days between submission and application deadline
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Max Hackathons Per Organization
                </label>
                <Input
                  type="number"
                  name="maxHackathonsPerOrg"
                  value={settings.maxHackathonsPerOrg}
                  onChange={handleChange}
                  min={1}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Maximum active hackathons per organization
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Settings */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Email Notifications</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="sendWelcomeEmail"
                  checked={settings.sendWelcomeEmail}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Welcome Email</span>
                  <p className="text-sm text-muted-foreground">
                    Send welcome email to new users
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="sendHackathonAlerts"
                  checked={settings.sendHackathonAlerts}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Hackathon Alerts</span>
                  <p className="text-sm text-muted-foreground">
                    Send alerts for new matching hackathons
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="sendWeeklyDigest"
                  checked={settings.sendWeeklyDigest}
                  onChange={handleChange}
                  className="rounded"
                />
                <div>
                  <span className="font-medium">Weekly Digest</span>
                  <p className="text-sm text-muted-foreground">
                    Send weekly summary of new hackathons
                  </p>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card className="border-amber-500/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <Bell className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold">Maintenance Mode</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="rounded"
              />
              <div>
                <span className="font-medium">Enable Maintenance Mode</span>
                <p className="text-sm text-muted-foreground">
                  Show maintenance page to all visitors
                </p>
              </div>
            </label>

            {settings.maintenanceMode && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Maintenance Message
                </label>
                <textarea
                  name="maintenanceMessage"
                  value={settings.maintenanceMessage}
                  onChange={handleChange}
                  rows={2}
                  className="w-full rounded-md border border-input px-3 py-2 text-sm"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
