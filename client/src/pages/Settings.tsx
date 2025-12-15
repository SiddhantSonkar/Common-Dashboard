import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Save, RefreshCw, HardDrive } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">System Settings</h2>
          <p className="text-muted-foreground">Manage global system configurations and thresholds.</p>
        </div>
        <Button className="gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Detection Thresholds</CardTitle>
            <CardDescription>Adjust sensitivity for violation detection models.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Helmet Detection Confidence</Label>
                <span className="text-sm text-muted-foreground">85%</span>
              </div>
              <Slider defaultValue={[85]} max={100} step={1} />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Vest Detection Confidence</Label>
                <span className="text-sm text-muted-foreground">70%</span>
              </div>
              <Slider defaultValue={[70]} max={100} step={1} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Gloves Detection Confidence</Label>
                <span className="text-sm text-muted-foreground">60%</span>
              </div>
              <Slider defaultValue={[60]} max={100} step={1} />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>False Positive Reduction</Label>
                <p className="text-xs text-muted-foreground">Enable aggressive filtering for artifacts.</p>
              </div>
              <Switch checked />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Storage & Retention</CardTitle>
            <CardDescription>Manage video retention policies.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center gap-4 p-4 border rounded-lg bg-accent/10">
               <HardDrive className="w-8 h-8 text-primary" />
               <div className="flex-1">
                 <div className="flex justify-between mb-1">
                   <span className="text-sm font-medium">Storage Usage</span>
                   <span className="text-sm text-muted-foreground">8.2TB / 10TB</span>
                 </div>
                 <div className="h-2 bg-muted rounded-full overflow-hidden">
                   <div className="h-full bg-primary w-[82%]" />
                 </div>
               </div>
             </div>

             <div className="space-y-2">
               <Label>Retain Violation Clips (Days)</Label>
               <SelectWrapper defaultValue="90" options={["30", "60", "90", "180", "365"]} />
             </div>

             <div className="space-y-2">
               <Label>Retain Continuous Footage (Days)</Label>
               <SelectWrapper defaultValue="7" options={["3", "7", "14", "30"]} />
             </div>

             <div className="flex items-center justify-between pt-2">
              <div className="space-y-0.5">
                <Label>Auto-Overwrite</Label>
                <p className="text-xs text-muted-foreground">Overwrite oldest footage when full.</p>
              </div>
              <Switch checked />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>System Maintenance</CardTitle>
            <CardDescription>Update firmware and restart services.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" /> Restart AI Engine
            </Button>
            <Button variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" /> Reboot Camera Hub
            </Button>
            <Button variant="secondary">Check for Updates</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper for Select to keep JSX clean
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
function SelectWrapper({ defaultValue, options }: { defaultValue: string, options: string[] }) {
  return (
    <Select defaultValue={defaultValue}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(opt => (
          <SelectItem key={opt} value={opt}>{opt} Days</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
