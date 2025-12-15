import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Maximize2, PlayCircle, AlertTriangle, MapPin, Clock, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlant } from "@/lib/plant-context";
import { useQuery } from "@tanstack/react-query";
import { fetchCameras, fetchViolationsByPlant } from "@/lib/api";
import cameraPlaceholder from "@assets/generated_images/factory_floor_cctv_feed.png";

export default function Dashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { selectedPlant } = usePlant();
  
  const { data: cameras = [], isLoading: camerasLoading } = useQuery({
    queryKey: ["cameras", selectedPlant],
    queryFn: () => fetchCameras(selectedPlant),
  });

  const { data: violations = [], isLoading: violationsLoading } = useQuery({
    queryKey: ["violations", selectedPlant],
    queryFn: () => fetchViolationsByPlant(selectedPlant, 10),
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 text-muted-foreground">
             <MapPin className="w-4 h-4" />
             <span className="font-medium text-foreground uppercase tracking-wide">
               {selectedPlant === 'plant-a' ? 'Plant A - Main' : 
                selectedPlant === 'plant-b' ? 'Plant B - Assembly' : 
                'Plant C - Warehouse'}
             </span>
          </div>

          <div className="h-6 w-px bg-border mx-2 hidden md:block" />

          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[220px] justify-start text-left font-medium h-10",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            <Select defaultValue="12:00">
              <SelectTrigger className="w-[120px] h-10">
                <SelectValue placeholder="Time" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }).map((_, i) => (
                  <SelectItem key={i} value={`${i.toString().padStart(2, '0')}:00`}>
                    {`${i.toString().padStart(2, '0')}:00`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button className="h-10 px-6">Apply</Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <Button variant="destructive" className="gap-2">
             <AlertTriangle className="w-4 h-4" />
             3 Active Violations
           </Button>
        </div>
      </div>

      {/* Camera Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {camerasLoading ? (
          <div className="col-span-3 text-center py-12 text-muted-foreground">
            Loading cameras...
          </div>
        ) : cameras.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-muted-foreground">
            No cameras available for this plant
          </div>
        ) : (
          cameras.map((camera) => (
            <div key={camera.id} className="group relative aspect-video bg-black rounded-lg overflow-hidden border border-border/50 shadow-md">
              <img 
                src={cameraPlaceholder} 
                alt={camera.name} 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              />
            
            {/* Overlay UI */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="bg-black/60 backdrop-blur px-2 py-1 rounded text-xs font-mono text-white flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full animate-pulse", camera.status === 'live' ? "bg-red-500" : "bg-yellow-500")}></span>
                  {camera.status.toUpperCase()}
                </div>
                <Button size="icon" variant="secondary" className="h-8 w-8 bg-black/50 hover:bg-black/80 text-white border-none">
                  <Maximize2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-mono text-sm text-white font-medium">{camera.name}</span>
                <Button size="sm" variant="outline" className="h-7 text-xs bg-transparent text-white border-white/20 hover:bg-white/20">
                  <PlayCircle className="w-3 h-3 mr-1" /> Playback
                </Button>
              </div>
            </div>

            {/* Static Overlay (Always Visible) */}
            <div className="absolute top-4 left-4 pointer-events-none group-hover:opacity-0 transition-opacity">
               <div className="bg-black/40 backdrop-blur px-2 py-1 rounded text-xs font-mono text-white/80 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  CAM-{camera.id.toString().padStart(2, '0')}
                </div>
            </div>
            </div>
          ))
        )}
      </div>

      {/* Recent Violations Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-primary" />
            Recent Detections
          </CardTitle>
        </CardHeader>
        <CardContent>
          {violationsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading violations...</div>
          ) : violations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No recent violations detected</div>
          ) : (
            <div className="space-y-4">
              {violations.map((violation) => (
              <div key={violation.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    violation.severity === 'High' ? "bg-red-500/20 text-red-500" :
                    violation.severity === 'Medium' ? "bg-yellow-500/20 text-yellow-500" :
                    "bg-blue-500/20 text-blue-500"
                  )}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{violation.type.replace("_", " ")}</h4>
                    <p className="text-xs text-muted-foreground">{violation.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-muted-foreground">
                    {new Date(violation.detectedAt).toLocaleTimeString()}
                  </span>
                  <div className="flex gap-2 mt-1">
                    <Button size="sm" variant="ghost" className="h-6 text-xs">View Clip</Button>
                  </div>
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
