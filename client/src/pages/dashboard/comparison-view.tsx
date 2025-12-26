import { useRouteComparison } from "@/hooks/use-dashboard-data";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ComparisonView() {
  const { data, isLoading } = useRouteComparison();

  if (isLoading) return <ComparisonSkeleton />;
  if (!data || !data.baseline) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <div className="bg-yellow-50 p-6 rounded-full">
          <AlertTriangle className="w-12 h-12 text-yellow-500" />
        </div>
        <h3 className="text-xl font-semibold">No Baseline Selected</h3>
        <p className="text-muted-foreground max-w-sm">
          Please go to the Routes tab and select a baseline route to enable compliance comparison.
        </p>
      </div>
    );
  }

  const { baseline, routes } = data;
  const targetIntensity = 89.34; // Example target

  const chartData = routes.map((r) => ({
    name: r.routeId,
    intensity: r.ghgIntensity,
    compliant: r.compliant,
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Baseline Card */}
        <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2">
              Current Baseline
              <Badge variant="secondary" className="bg-primary/10 text-primary">Active</Badge>
            </CardTitle>
            <CardDescription>Target comparison metric for all fleet operations</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Vessel</p>
              <p className="text-lg font-semibold">{baseline.vesselType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fuel Mix</p>
              <p className="text-lg font-semibold">{baseline.fuelType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">GHG Intensity</p>
              <p className="text-2xl font-bold font-mono text-primary">
                {baseline.ghgIntensity.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">gCO2e/MJ</p>
            </div>
          </CardContent>
        </Card>

        {/* Comparison Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Fleet GHG Intensity Analysis</CardTitle>
            <CardDescription>Comparison against target of {targetIntensity} gCO2e/MJ</CardDescription>
          </CardHeader>
          <CardContent className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <ReferenceLine y={targetIntensity} stroke="#EF4444" strokeDasharray="3 3" label="Max Limit" />
                <Bar dataKey="intensity" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.intensity > targetIntensity ? "#EF4444" : "#10B981"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Status Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route</TableHead>
                <TableHead>GHG Intensity</TableHead>
                <TableHead>Target Deviation</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell className="font-medium">{route.routeId}</TableCell>
                  <TableCell>{route.ghgIntensity.toFixed(2)}</TableCell>
                  <TableCell>
                    <span className={route.percentDiff > 0 ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                      {route.percentDiff > 0 ? "+" : ""}{route.percentDiff.toFixed(2)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center">
                      {route.compliant ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 shadow-none border-green-200">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Compliant
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-100 shadow-none border-red-200">
                          <XCircle className="w-3 h-3 mr-1" /> Non-Compliant
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ComparisonSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-[250px] w-full" />
        <Skeleton className="h-[250px] w-full" />
      </div>
      <Skeleton className="h-[300px] w-full" />
    </div>
  );
}
