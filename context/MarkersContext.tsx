import { Marker } from '@/types';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useDatabase } from './DatabaseContext';

interface MarkersContextType {
  markers: Marker[];
  refreshMarkers: () => Promise<void>;
  addMarker: (lat: number, lon: number) => Promise<boolean>;
  removeMarker: (id: number) => Promise<void>;
}

const MarkersContext = createContext<MarkersContextType | null>(null);

export const useMarkers = () => {
  const ctx = useContext(MarkersContext);
  if (!ctx) throw new Error("useMarkers must be used within MarkersProvider");
  return ctx;
};

export const MarkersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { db, getMarkers, addMarker: dbAddMarker, deleteMarker: dbDeleteMarker } = useDatabase();
  const [markers, setMarkers] = useState<Marker[]>([]);

  const refreshMarkers = async () => {
    if (db) {
      const data = await getMarkers();
      setMarkers(data);
    }
  };

  // Загружаем маркеры при старте, когда БД готова
  useEffect(() => {
    if (db) refreshMarkers();
  }, [db]);

  const addMarker = async (lat: number, lon: number) => {
    try {
      await dbAddMarker(lat, lon);
      await refreshMarkers();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const removeMarker = async (id: number) => {
    try {
      await dbDeleteMarker(id);
      await refreshMarkers();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <MarkersContext.Provider value={{ markers, refreshMarkers, addMarker, removeMarker }}>
      {children}
    </MarkersContext.Provider>
  );
};