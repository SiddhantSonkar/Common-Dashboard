import { createContext, useContext, useState, ReactNode } from "react";

type PlantId = "plant-a" | "plant-b" | "plant-c";

interface PlantContextType {
  selectedPlant: PlantId;
  setSelectedPlant: (plant: PlantId) => void;
}

const PlantContext = createContext<PlantContextType | undefined>(undefined);

export function PlantProvider({ children }: { children: ReactNode }) {
  const [selectedPlant, setSelectedPlant] = useState<PlantId>("plant-a");

  return (
    <PlantContext.Provider value={{ selectedPlant, setSelectedPlant }}>
      {children}
    </PlantContext.Provider>
  );
}

export function usePlant() {
  const context = useContext(PlantContext);
  if (context === undefined) {
    throw new Error("usePlant must be used within a PlantProvider");
  }
  return context;
}
