import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

interface CardStatsProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  className?: string;
  icon?: React.ReactNode;
}

export function CardStats({ 
  title, 
  value, 
  description, 
  trend, 
  trendValue,
  className,
  icon
}: CardStatsProps) {
  return (
    <Card className={cn("hover:shadow-md transition-shadow duration-200 border-border/50", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground font-display">
          {title}
        </CardTitle>
        {icon && <div className="text-muted-foreground/50">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-display tracking-tight">{value}</div>
        {(description || trend) && (
          <div className="flex items-center mt-1 space-x-2 text-xs text-muted-foreground">
            {trend && (
              <span className={cn(
                "flex items-center font-medium",
                trend === "up" ? "text-green-600" : 
                trend === "down" ? "text-red-600" : 
                "text-yellow-600"
              )}>
                {trend === "up" && <ArrowUp className="w-3 h-3 mr-1" />}
                {trend === "down" && <ArrowDown className="w-3 h-3 mr-1" />}
                {trend === "neutral" && <Minus className="w-3 h-3 mr-1" />}
                {trendValue}
              </span>
            )}
            <span>{description}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
