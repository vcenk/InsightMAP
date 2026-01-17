import AsyncStorage from "@react-native-async-storage/async-storage";
import { Recording } from "@/types/recording";

const RECORDINGS_KEY = "@insightmap_recordings";

export async function getRecordings(): Promise<Recording[]> {
  try {
    const data = await AsyncStorage.getItem(RECORDINGS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error("Error getting recordings:", error);
    return [];
  }
}

export async function saveRecording(recording: Recording): Promise<void> {
  try {
    const recordings = await getRecordings();
    const existingIndex = recordings.findIndex((r) => r.id === recording.id);
    if (existingIndex >= 0) {
      recordings[existingIndex] = recording;
    } else {
      recordings.unshift(recording);
    }
    await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));
  } catch (error) {
    console.error("Error saving recording:", error);
    throw error;
  }
}

export async function deleteRecording(id: string): Promise<void> {
  try {
    const recordings = await getRecordings();
    const filtered = recordings.filter((r) => r.id !== id);
    await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting recording:", error);
    throw error;
  }
}

export async function getRecording(id: string): Promise<Recording | null> {
  try {
    const recordings = await getRecordings();
    return recordings.find((r) => r.id === id) || null;
  } catch (error) {
    console.error("Error getting recording:", error);
    return null;
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return "Today";
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }
}
