import { useState } from "react";
import { useBankingRecords, useBankSurplus, useComplianceCb } from "@/hooks/use-dashboard-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Coins, History, TrendingUp } from "lucide-react";
import { CardStats } from "@/components/ui/card-stats";

export function BankingView() {
  const [shipId, setShipId] = useState("SHIP-001"); // In a real app, this comes from context/selection
  const { data: records } = useBankingRecords({ shipId });
  const { data: compliance } = useComplianceCb(shipId, 2024);
  
  const { mutate: bankSurplus, isPending } = useBankSurplus();
  const { toast } = useToast();
  const [amount, setAmount] = useState<string>("");

  const handleBank = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;

    bankSurplus({ shipId, year: 2024, amount: val }, {
      onSuccess: () => {
        toast({ title: "Surplus Banked", description: `Successfully banked ${val} gCO2e.` });
        setAmount("");
      },
      onError: (err) => {
        toast({ title: "Banking Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CardStats 
          title="Current Compliance Balance" 
          value={compliance?.cb.toFixed(2) || "Loading..."}
          trend={compliance?.status === "surplus" ? "up" : "down"}
          trendValue={compliance?.status}
          icon={<TrendingUp className="w-4 h-4" />}
          className={compliance?.status === "surplus" ? "border-green-200 bg-green-50/50" : "border-red-200 bg-red-50/50"}
        />
        <CardStats 
          title="Total Banked Surplus" 
          value={records?.reduce((acc, r) => acc + r.amountGco2eq, 0).toFixed(2) || "0.00"}
          icon={<Coins className="w-4 h-4" />}
        />
        <CardStats 
          title="Banking Period" 
          value="2024-2025"
          description="Article 20 Compliance Cycle"
          icon={<History className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Banking Action Form */}
        <Card className="lg:col-span-1 border-primary/20 shadow-lg shadow-primary/5">
          <CardHeader>
            <CardTitle>Bank Surplus</CardTitle>
            <CardDescription>Store surplus for future compliance periods.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBank} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount to Bank (gCO2eq)</Label>
                <Input 
                  id="amount" 
                  type="number" 
                  placeholder="0.00" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="font-mono"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isPending || !amount}
              >
                {isPending ? "Processing..." : "Confirm Transaction"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Ship ID</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="text-right">Amount (gCO2eq)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records?.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="text-muted-foreground">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{record.shipId}</TableCell>
                    <TableCell>{record.year}</TableCell>
                    <TableCell className="text-right font-mono text-primary font-medium">
                      +{record.amountGco2eq.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
                {(!records || records.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      No banking transactions recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
