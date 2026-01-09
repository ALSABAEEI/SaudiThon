"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, Button, Input, Badge } from "@/components/ui";
import {
  Search,
  MoreVertical,
  Mail,
  Shield,
  ShieldOff,
  Trash2,
  Eye,
  Filter,
} from "lucide-react";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: "USER" | "ORGANIZER" | "ADMIN";
  createdAt: string;
  emailVerified: string | null;
  _count?: {
    bookmarks: number;
  };
}

const roleColors: Record<string, string> = {
  USER: "bg-gray-100 text-gray-800",
  ORGANIZER: "bg-blue-100 text-blue-800",
  ADMIN: "bg-purple-100 text-purple-800",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // In production, this would fetch from the API
      // Mock data for demonstration
      setUsers([
        {
          id: "1",
          name: "Ahmed Al-Saud",
          email: "ahmed@example.com",
          role: "ADMIN",
          createdAt: new Date().toISOString(),
          emailVerified: new Date().toISOString(),
        },
        {
          id: "2",
          name: "Sara Mohammed",
          email: "sara@example.com",
          role: "ORGANIZER",
          createdAt: new Date().toISOString(),
          emailVerified: new Date().toISOString(),
        },
        {
          id: "3",
          name: "Khalid Ibrahim",
          email: "khalid@example.com",
          role: "USER",
          createdAt: new Date().toISOString(),
          emailVerified: null,
        },
      ]);
      setTotalPages(1);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: "USER" | "ORGANIZER" | "ADMIN") => {
    try {
      // In production, this would update via the API
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (error) {
      console.error("Failed to update role:", error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      // In production, this would delete via the API
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Users</h1>
        <p className="text-muted-foreground">
          Manage platform users and their roles
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-md border border-input px-3 py-2 text-sm"
              >
                <option value="all">All Roles</option>
                <option value="USER">User</option>
                <option value="ORGANIZER">Organizer</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No users found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      User
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Role
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium">
                      Joined
                    </th>
                    <th className="text-right px-4 py-3 text-sm font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-medium">
                              {(user.name || user.email)[0].toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">
                              {user.name || "Unnamed"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={roleColors[user.role]}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {user.emailVerified ? (
                          <Badge className="bg-emerald-100 text-emerald-800">
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-100 text-amber-800">
                            Unverified
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative group">
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                            <div className="absolute right-0 top-full mt-1 w-48 bg-background border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                              <div className="p-1">
                                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted">
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </button>
                                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted">
                                  <Mail className="h-4 w-4" />
                                  Send Email
                                </button>
                                <div className="h-px bg-border my-1" />
                                {user.role !== "ADMIN" && (
                                  <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted"
                                    onClick={() =>
                                      handleRoleChange(user.id, "ADMIN")
                                    }
                                  >
                                    <Shield className="h-4 w-4" />
                                    Make Admin
                                  </button>
                                )}
                                {user.role === "ADMIN" && (
                                  <button
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted"
                                    onClick={() =>
                                      handleRoleChange(user.id, "USER")
                                    }
                                  >
                                    <ShieldOff className="h-4 w-4" />
                                    Remove Admin
                                  </button>
                                )}
                                <button
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-muted text-destructive"
                                  onClick={() => handleDeleteUser(user.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete User
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
