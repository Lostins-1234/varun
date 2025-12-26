import { useState } from "react";
import { useRoutes, useSetBaseline } from "@/hooks/use-dashboard-data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Ship, Anchor, Leaf } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export function RoutesView() {
  const [yearFilter, setYearFilter] = useState<string>("2024");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  
  const { data: routes, isLoading } = useRoutes({
    year: parseInt(yearFilter),
    vesselType: typeFilter === "all" ? undefined : typeFilter,
  });

  const { mutate: setBaseline, isPending: isSettingBaseline } = useSetBaseline();
  const { toast } = useToast();

  const handleSetBaseline = (id: number) => {
    setBaseline({ id }, {
      onSuccess: () => {
        toast({
          title: "Baseline Updated",
          description: "This route is now the compliance baseline.",
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not set baseline. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) return <RoutesSkeleton />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <h2 className="text-2xl font-bold font-display text-primary tracking-tight">Vessel Routes</h2>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2025">2025</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Vessel Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vessels</SelectItem>
              <SelectItem value="Container">Container</SelectItem>
              <SelectItem value="Tanker">Tanker</SelectItem>
              <SelectItem value="Bulker">Bulker</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="font-semibold">Route ID</TableHead>
              <TableHead className="font-semibold">Vessel Type</TableHead>
              <TableHead className="font-semibold">Fuel</TableHead>
              <TableHead className="text-right font-semibold">GHG Intensity</TableHead>
              <TableHead className="text-right font-semibold">Consumption</TableHead>
              <TableHead className="text-right font-semibold">Emissions</TableHead>
              <TableHead className="text-center font-semibold">Baseline</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes?.map((route) => (
              <TableRow key={route.id} className="group hover:bg-muted/50 transition-colors">
                <TableCell className="font-medium font-mono text-xs">{route.routeId}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Ship className="w-4 h-4 text-muted-foreground" />
                    {route.vesselType}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
                    <Leaf className="w-3 h-3 mr-1" />
                    {route.fuelType}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{route.ghgIntensity.toFixed(2)}</TableCell>
                <TableCell className="text-right">{route.fuelConsumption.toLocaleString()} t</TableCell>
                <TableCell className="text-right">{route.totalEmissions.toLocaleString()} tCO2</TableCell>
                <TableCell className="text-center">
                  {route.isBaseline && (
                    <Badge className="bg-green-500 hover:bg-green-600">Baseline</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {!route.isBaseline && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      disabled={isSettingBaseline}
                      onClick={() => handleSetBaseline(route.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Set as Baseline
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(!routes || routes.length === 0) && (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No routes found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function RoutesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <Skeleton className="h-8 w-40" />
        <div className="flex gap-3">
          <Skeleton className="h-10 w-[120px]" />
          <Skeleton className="h-10 w-[180px]" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
