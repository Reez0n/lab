import { initDatabase } from "@/database/schema";
import { Marker, MarkerImage } from "@/types";
import * as SQLite from 'expo-sqlite';
import React, { createContext, useContext, useEffect, useState } from "react";

interface DatabaseContextType {
  db: SQLite.SQLiteDatabase | null;
  isLoading: boolean;
  addMarker: (lat: number, lon: number) => Promise<number>;
  deleteMarker: (id: number) => Promise<void>;
  getMarkers: () => Promise<Marker[]>;
  addImage: (markerId: number, uri: string) => Promise<void>;
  deleteImage: (id: number) => Promise<void>;
  getMarkerImages: (markerId: number) => Promise<MarkerImage[]>;
}

const DatabaseContext = createContext<DatabaseContextType | null>(null);

export const useDatabase = () => {
  const ctx = useContext(DatabaseContext);
  if (!ctx) throw new Error("useDatabase должен быть внутри DatabaseProvider");
  return ctx;
};

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initDatabase()
      .then(setDb)
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, []);

  const addMarker = async (latitude: number, longitude: number) => {
    if (!db) throw new Error("DB not ready");
    const res = await db.runAsync(
      "INSERT INTO markers (latitude, longitude) VALUES (?, ?)",
      [latitude, longitude]
    );
    return res.lastInsertRowId;
  };

  const deleteMarker = async (id: number) => {
    if (!db) throw new Error("DB not ready");
    await db.withTransactionAsync(async () => {
        await db.runAsync("DELETE FROM marker_images WHERE marker_id = ?", [id]);
        await db.runAsync("DELETE FROM markers WHERE id = ?", [id]);
    });
  };

  const getMarkers = async (): Promise<Marker[]> => {
    if (!db) return [];
    return await db.getAllAsync<Marker>("SELECT * FROM markers");
  };

  const addImage = async (markerId: number, uri: string) => {
    if (!db) throw new Error("DB not ready");
    await db.runAsync("INSERT INTO marker_images (marker_id, uri) VALUES (?, ?)", [markerId, uri]);
  };

  const deleteImage = async (id: number) => {
    if (!db) throw new Error("DB not ready");
    await db.runAsync("DELETE FROM marker_images WHERE id = ?", [id]);
  };

  const getMarkerImages = async (markerId: number): Promise<MarkerImage[]> => {
    if (!db) return [];
    return await db.getAllAsync<MarkerImage>(
        "SELECT * FROM marker_images WHERE marker_id = ?", 
        [markerId]
    );
  };

  return (
    <DatabaseContext.Provider value={{ 
        db, isLoading, addMarker, deleteMarker, getMarkers, addImage, deleteImage, getMarkerImages 
    }}>
      {children}
    </DatabaseContext.Provider>
  );
};