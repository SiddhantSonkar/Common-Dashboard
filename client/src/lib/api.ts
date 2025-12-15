import type { Plant, Camera, Violation, User } from "@shared/schema";

const API_BASE = "/api";

// Plants
export async function fetchPlants(): Promise<Plant[]> {
  const response = await fetch(`${API_BASE}/plants`);
  if (!response.ok) throw new Error("Failed to fetch plants");
  return response.json();
}

// Cameras
export async function fetchCameras(plantId?: string): Promise<Camera[]> {
  const url = plantId 
    ? `${API_BASE}/cameras?plantId=${plantId}`
    : `${API_BASE}/cameras`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch cameras");
  return response.json();
}

// Violations
export async function fetchViolationsByPlant(plantId: string, limit: number = 10): Promise<Violation[]> {
  const response = await fetch(`${API_BASE}/violations?plantId=${plantId}&limit=${limit}`);
  if (!response.ok) throw new Error("Failed to fetch violations");
  return response.json();
}

export async function fetchViolationsByDateRange(startDate: Date, endDate: Date): Promise<Violation[]> {
  const response = await fetch(
    `${API_BASE}/violations?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
  );
  if (!response.ok) throw new Error("Failed to fetch violations");
  return response.json();
}

export async function acknowledgeViolation(id: number, userId: number): Promise<Violation> {
  const response = await fetch(`${API_BASE}/violations/${id}/acknowledge`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  if (!response.ok) throw new Error("Failed to acknowledge violation");
  return response.json();
}

// Analytics
export async function fetchViolationStats(plantId?: string): Promise<any> {
  const url = plantId 
    ? `${API_BASE}/analytics/stats?plantId=${plantId}`
    : `${API_BASE}/analytics/stats`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch stats");
  return response.json();
}

export async function fetchWeeklyTrends(): Promise<any> {
  const response = await fetch(`${API_BASE}/analytics/weekly`);
  if (!response.ok) throw new Error("Failed to fetch weekly trends");
  return response.json();
}

export async function fetchViolationSummary(): Promise<any> {
  const response = await fetch(`${API_BASE}/analytics/summary`);
  if (!response.ok) throw new Error("Failed to fetch summary");
  return response.json();
}

export async function fetchTopRiskAreas(): Promise<any> {
  const response = await fetch(`${API_BASE}/analytics/risk-areas`);
  if (!response.ok) throw new Error("Failed to fetch risk areas");
  return response.json();
}

// Users
export async function fetchUsers(): Promise<Omit<User, 'password'>[]> {
  const response = await fetch(`${API_BASE}/users`);
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
}

export async function updateUserRole(id: number, role: string): Promise<Omit<User, 'password'>> {
  const response = await fetch(`${API_BASE}/users/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!response.ok) throw new Error("Failed to update user role");
  return response.json();
}
