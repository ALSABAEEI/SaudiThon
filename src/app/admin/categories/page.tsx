"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import { Plus, Edit2, Trash2, Tags, GripVertical } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  order: number;
  _count?: {
    hackathons: number;
  };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "",
    color: "#6366f1",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      // In production, this would fetch from the API
      setCategories([
        {
          id: "1",
          name: "Artificial Intelligence",
          slug: "ai",
          description: "AI and machine learning hackathons",
          icon: "🤖",
          color: "#6366f1",
          order: 1,
          _count: { hackathons: 5 },
        },
        {
          id: "2",
          name: "FinTech",
          slug: "fintech",
          description: "Financial technology innovation",
          icon: "💰",
          color: "#10b981",
          order: 2,
          _count: { hackathons: 3 },
        },
        {
          id: "3",
          name: "Healthcare",
          slug: "healthcare",
          description: "Health and medical technology",
          icon: "🏥",
          color: "#ef4444",
          order: 3,
          _count: { hackathons: 2 },
        },
        {
          id: "4",
          name: "Sustainability",
          slug: "sustainability",
          description: "Green tech and environmental solutions",
          icon: "🌱",
          color: "#22c55e",
          order: 4,
          _count: { hackathons: 4 },
        },
      ]);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        icon: category.icon || "",
        color: category.color || "#6366f1",
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: "",
        slug: "",
        description: "",
        icon: "",
        color: "#6366f1",
      });
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In production, this would save to the API
      if (editingCategory) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingCategory.id ? { ...c, ...formData } : c
          )
        );
      } else {
        const newCategory: Category = {
          id: Date.now().toString(),
          ...formData,
          order: categories.length + 1,
          _count: { hackathons: 0 },
        };
        setCategories((prev) => [...prev, newCategory]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save category:", error);
    }
  };

  const handleDelete = async (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    if (category?._count?.hackathons && category._count.hackathons > 0) {
      alert("Cannot delete category with existing hackathons");
      return;
    }

    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      // In production, this would delete via the API
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Categories</h1>
          <p className="text-muted-foreground">
            Manage hackathon categories and tags
          </p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Categories Grid */}
      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">
          Loading categories...
        </div>
      ) : categories.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <Tags className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No categories yet</p>
            <Button className="mt-4" onClick={() => handleOpenModal()}>
              Create First Category
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id} className="relative group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-12 w-12 rounded-lg flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      {category.icon || "📁"}
                    </div>
                    <div>
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        /{category.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenModal(category)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {category.description && (
                  <p className="text-sm text-muted-foreground mt-3">
                    {category.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="outline">
                    {category._count?.hackathons || 0} hackathons
                  </Badge>
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: category.color || "#6366f1" }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <h2 className="text-lg font-semibold">
                {editingCategory ? "Edit Category" : "Add Category"}
              </h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                        slug: editingCategory
                          ? prev.slug
                          : generateSlug(e.target.value),
                      }));
                    }}
                    placeholder="e.g., Artificial Intelligence"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Slug</label>
                  <Input
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="e.g., ai"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full rounded-md border border-input px-3 py-2 text-sm"
                    placeholder="Brief description..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Icon</label>
                    <Input
                      value={formData.icon}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, icon: e.target.value }))
                      }
                      placeholder="🤖"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Use an emoji
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            color: e.target.value,
                          }))
                        }
                        className="h-9 w-12 rounded border cursor-pointer"
                      />
                      <Input
                        value={formData.color}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            color: e.target.value,
                          }))
                        }
                        placeholder="#6366f1"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingCategory ? "Save Changes" : "Create Category"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
