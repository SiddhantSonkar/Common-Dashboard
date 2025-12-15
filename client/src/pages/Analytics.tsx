import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, HardHat, Hand, User, Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchWeeklyTrends, fetchViolationSummary, fetchTopRiskAreas } from "@/lib/api";

export default function Analytics() {
  const { data: weeklyTrends = [], isLoading: trendsLoading } = useQuery({
    queryKey: ["analytics", "weekly"],
    queryFn: fetchWeeklyTrends,
  });

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["analytics", "summary"],
    queryFn: fetchViolationSummary,
  });

  const { data: riskAreas = [], isLoading: riskLoading } = useQuery({
    queryKey: ["analytics", "risk-areas"],
    queryFn: fetchTopRiskAreas,
  });

  const formatType = (type: string) => {
    return type.replace('no_', 'No ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getPlantName = (plantId: string) => {
    const names: Record<string, string> = {
      'plant-a': 'Plant A',
      'plant-b': 'Plant B',
      'plant-c': 'Plant C',
    };
    return names[plantId] || plantId;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" data-testid="text-analytics-title">Analytics Overview</h2>
          <p className="text-muted-foreground">Detailed analysis of safety violations and trends.</p>
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-download-report">
          <Download className="w-4 h-4" /> View Report
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Violations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-violations">
              {summaryLoading ? "..." : summary?.total || 0}
            </div>
            <p className="text-xs text-muted-foreground">All detected violations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Frequent</CardTitle>
            <HardHat className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-most-frequent">
              {summaryLoading ? "..." : formatType(summary?.mostFrequent?.type || 'none')}
            </div>
            <p className="text-xs text-muted-foreground">
              {summary?.mostFrequent?.percentage || 0}% of all violations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Safest Plant</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-safest-plant">
              {summaryLoading ? "..." : getPlantName(summary?.safestPlant || 'N/A')}
            </div>
            <p className="text-xs text-muted-foreground">
              Only {summary?.safestPlantCount || 0} incidents this week
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends" data-testid="tab-trends">Weekly Trends</TabsTrigger>
          <TabsTrigger value="distribution" data-testid="tab-distribution">Violation Type</TabsTrigger>
        </TabsList>
        
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Violation Trends (Last 7 Days)</CardTitle>
              <CardDescription>Daily breakdown of detected safety violations across all zones.</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[350px] w-full">
                {trendsLoading ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Loading trends...
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted/20" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        cursor={{ fill: "hsl(var(--muted)/0.2)" }}
                      />
                      <Bar dataKey="helmet" name="No Helmet" fill="hsl(0, 84%, 60%)" radius={[4, 4, 0, 0]} stackId="a" />
                      <Bar dataKey="vest" name="No Vest" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} stackId="a" />
                      <Bar dataKey="gloves" name="No Gloves" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Violation Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  {summaryLoading ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      Loading distribution...
                    </div>
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={summary?.distribution || []}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {(summary?.distribution || []).map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </>
                  )}
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  {(summary?.distribution || []).map((item: any) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
               <CardHeader>
                <CardTitle>Top At-Risk Areas</CardTitle>
                <CardDescription>Zones with highest frequency of violations</CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                    {riskLoading ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Loading risk areas...
                      </div>
                    ) : riskAreas.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No violation data yet
                      </div>
                    ) : (
                      riskAreas.map((zone: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-3 border rounded bg-muted/30" data-testid={`risk-area-${i}`}>
                           <div>
                              <div className="font-medium">{zone.area}</div>
                              <div className="text-xs text-muted-foreground">Most common: {zone.type}</div>
                           </div>
                           <div className="text-xl font-bold font-mono">{zone.count}</div>
                        </div>
                      ))
                    )}
                 </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
