import { useState } from "react";
import { usePools, useCreatePool, useRoutes } from "@/hooks/use-dashboard-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, Ship } from "lucide-react";

export function PoolingView() {
  const { data: pools, isLoading: loadingPools } = usePools();
  const { data: routes } = useRoutes(); // In real app, we'd fetch unique ships, not routes
  const { mutate: createPool, isPending } = useCreatePool();
  const { toast } = useToast();
  
  const [selectedShips, setSelectedShips] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Extract unique ships for the pool creation list
  const availableShips = Array.from(new Set(routes?.map(r => r.routeId) || []));

  const toggleShip = (id: string) => {
    setSelectedShips(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleCreatePool = () => {
    createPool({ year: 2024, shipIds: selectedShips }, {
      onSuccess: () => {
        toast({ title: "Pool Created", description: "Compliance pool successfully established." });
        setIsDialogOpen(false);
        setSelectedShips([]);
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold font-display text-primary tracking-tight">Compliance Pools</h2>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Create New Pool
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Compliance Pool</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <p className="text-sm text-muted-foreground">Select vessels to include in the pool for 2024.</p>
              <div className="border rounded-lg divide-y max-h-[300px] overflow-y-auto">
                {availableShips.map(ship => (
                  <div key={ship} className="flex items-center p-3 hover:bg-muted/50">
                    <Checkbox 
                      id={ship} 
                      checked={selectedShips.includes(ship)}
                      onCheckedChange={() => toggleShip(ship)}
                    />
                    <label htmlFor={ship} className="ml-3 text-sm font-medium flex items-center cursor-pointer w-full">
                      <Ship className="w-4 h-4 mr-2 text-muted-foreground" />
                      {ship}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={handleCreatePool} disabled={isPending || selectedShips.length < 2} className="w-full">
              {isPending ? "Creating..." : "Confirm Pool"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pools?.map((pool) => {
          const totalAfter = pool.members.reduce((acc, m) => acc + m.cbAfter, 0);
          const isPositive = totalAfter >= 0;

          return (
            <Card key={pool.id} className="group hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">Pool #{pool.id}</CardTitle>
                    <CardDescription>Year: {pool.year}</CardDescription>
                  </div>
                  <Badge variant={isPositive ? "default" : "destructive"} className="shadow-none">
                    {isPositive ? "Compliant" : "Deficit"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium text-muted-foreground">Net Compliance Balance</span>
                    <span className={cn(
                      "text-lg font-bold font-mono",
                      isPositive ? "text-green-600" : "text-red-600"
                    )}>
                      {totalAfter.toFixed(2)}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center">
                      <Users className="w-3 h-3 mr-1" /> Members
                    </h4>
                    <div className="space-y-1">
                      {pool.members.map(member => (
                        <div key={member.id} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                          <span className="font-mono">{member.shipId}</span>
                          <span className={member.cbAfter >= 0 ? "text-green-600" : "text-red-600"}>
                            {member.cbAfter.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        
        {(!pools || pools.length === 0) && (
          <div className="col-span-full h-48 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl">
            <Users className="w-10 h-10 mb-2 opacity-20" />
            <p>No active pools found</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper util import in same file just for this page snippet
import { cn } from "@/lib/utils";
