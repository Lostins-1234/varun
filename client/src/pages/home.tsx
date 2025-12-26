import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RoutesView } from "./dashboard/routes-view";
import { ComparisonView } from "./dashboard/comparison-view";
import { BankingView } from "./dashboard/banking-view";
import { PoolingView } from "./dashboard/pooling-view";
import { Ship, BarChart3, Wallet, Users, Anchor } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/25">
              <Anchor className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold font-display tracking-tight text-foreground">
              FuelEU <span className="text-primary">Maritime</span>
            </h1>
          </div>
          <div className="text-sm text-muted-foreground hidden sm:block">
            Compliance Dashboard v1.0
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="routes" className="space-y-8">
          <div className="flex justify-center sm:justify-start overflow-x-auto pb-2 sm:pb-0">
            <TabsList className="grid w-full sm:w-auto grid-cols-4 h-12 p-1 bg-muted/50 rounded-xl">
              <TabsTrigger value="routes" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Ship className="w-4 h-4 mr-2" />
                Routes
              </TabsTrigger>
              <TabsTrigger value="compare" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analyze
              </TabsTrigger>
              <TabsTrigger value="banking" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Wallet className="w-4 h-4 mr-2" />
                Banking
              </TabsTrigger>
              <TabsTrigger value="pooling" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Users className="w-4 h-4 mr-2" />
                Pooling
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="routes" className="focus-visible:outline-none">
            <RoutesView />
          </TabsContent>
          
          <TabsContent value="compare" className="focus-visible:outline-none">
            <ComparisonView />
          </TabsContent>
          
          <TabsContent value="banking" className="focus-visible:outline-none">
            <BankingView />
          </TabsContent>
          
          <TabsContent value="pooling" className="focus-visible:outline-none">
            <PoolingView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
