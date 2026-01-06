import { useIntersections } from "@/hooks/use-intersections";
import { useTrendsMostLogs } from "@/hooks/use-logs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { AlertTriangle, CheckCircle, Activity, TrendingUp, AlertOctagon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/StatusBadge";

export default function Dashboard() {
  const { data: intersections, isLoading: loadingIntersections } = useIntersections();
  const { data: trendData, isLoading: loadingTrends } = useTrendsMostLogs();

  if (loadingIntersections || loadingTrends) {
    return <DashboardSkeleton />;
  }

  // Calculate stats
  const totalIntersections = intersections?.length || 0;
  const statusCounts = intersections?.reduce((acc, curr) => {
    acc[curr.assetHealth] = (acc[curr.assetHealth] || 0) + 1;
    return acc;
  }, { Green: 0, Yellow: 0, Red: 0 } as Record<string, number>);

  const healthData = [
    { name: 'Healthy', value: statusCounts?.Green || 0, color: '#10b981' }, // emerald-500
    { name: 'Warning', value: statusCounts?.Yellow || 0, color: '#f59e0b' }, // amber-500
    { name: 'Critical', value: statusCounts?.Red || 0, color: '#f43f5e' }, // rose-500
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 md:pt-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Command Center</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Live status overview and performance analytics</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs font-medium text-muted-foreground">Last Updated</p>
          <p className="font-mono text-sm md:text-base text-foreground">{new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="bg-card shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Assets</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIntersections}</div>
            <p className="text-xs text-muted-foreground mt-1">Monitored Intersections</p>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Healthy</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {statusCounts?.Green}
            </div>
            <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1">
              {((statusCounts?.Green || 0) / totalIntersections * 100).toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="bg-amber-50/50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">Attention Needed</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">
              {statusCounts?.Yellow}
            </div>
            <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-1">Requires inspection</p>
          </CardContent>
        </Card>

        <Card className="bg-rose-50/50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-rose-600 dark:text-rose-400">Critical Failures</CardTitle>
            <AlertOctagon className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-700 dark:text-rose-300">
              {statusCounts?.Red}
            </div>
            <p className="text-xs text-rose-600/80 dark:text-rose-400/80 mt-1">Immediate action required</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Frequent Issues Trend */}
        <Card className="col-span-1 lg:col-span-2 shadow-md">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Highest Frequency Issue</CardTitle>
            </div>
            <CardDescription>Intersection with the most maintenance logs in last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {trendData ? (
              <div className="flex flex-col sm:flex-row items-center justify-between p-4 md:p-6 bg-muted/30 rounded-xl border border-border gap-4">
                <div className="text-center sm:text-left">
                  <h3 className="text-lg md:text-xl font-semibold text-foreground">{trendData.intersectionName}</h3>
                  <p className="text-muted-foreground text-xs md:text-sm mt-1">Intersection ID: #{trendData.intersectionId}</p>
                </div>
                <div className="text-center">
                  <span className="block text-3xl md:text-4xl font-bold text-primary">{trendData.logCount}</span>
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Logs / 30 Days</span>
                </div>
              </div>
            ) : (
              <div className="h-32 flex items-center justify-center text-muted-foreground">
                No recent log data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Health Distribution Chart */}
        <Card className="shadow-md flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle>Asset Health Distribution</CardTitle>
            <CardDescription>Current status breakdown</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col min-h-[300px] p-0">
            <div className="flex-1 min-h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {healthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    itemStyle={{ fontWeight: 600 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="px-4 pb-6 mt-auto">
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
                {healthData.map((entry) => (
                  <div key={entry.name} className="flex items-center text-xs whitespace-nowrap">
                    <span 
                      className="w-2.5 h-2.5 rounded-full mr-2 shrink-0" 
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="font-medium">{entry.name}</span>
                    <span className="ml-1 text-muted-foreground">({entry.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Intersections */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Critical Intersections</CardTitle>
          <CardDescription>Locations currently reporting Red status</CardDescription>
        </CardHeader>
        <CardContent>
          {(statusCounts?.Red || 0) > 0 ? (
            <div className="space-y-4">
              {intersections?.filter(i => i.assetHealth === 'Red').map(intersection => (
                <div key={intersection.id} className="flex items-center justify-between p-3 rounded-lg bg-rose-50 border border-rose-100 dark:bg-rose-900/10 dark:border-rose-900/50">
                  <div className="flex items-center gap-3">
                    <AlertOctagon className="h-5 w-5 text-rose-500" />
                    <span className="font-medium text-rose-900 dark:text-rose-100">{intersection.locationName}</span>
                  </div>
                  <StatusBadge status="Red" size="sm" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <CheckCircle className="h-10 w-10 text-emerald-500/50 mb-3" />
              <p>All systems operational. No critical failures.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attention Needed Intersections */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Attention Needed</CardTitle>
          <CardDescription>Locations currently reporting Yellow status</CardDescription>
        </CardHeader>
        <CardContent>
          {(statusCounts?.Yellow || 0) > 0 ? (
            <div className="space-y-4">
              {intersections?.filter(i => i.assetHealth === 'Yellow').map(intersection => (
                <div key={intersection.id} className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100 dark:bg-amber-900/10 dark:border-amber-900/50">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <span className="font-medium text-amber-900 dark:text-amber-100">{intersection.locationName}</span>
                  </div>
                  <StatusBadge status="Yellow" size="sm" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <CheckCircle className="h-10 w-10 text-emerald-500/50 mb-3" />
              <p>No intersections requiring attention.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 md:space-y-8 pt-8 md:pt-0">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32 md:w-48" />
          <Skeleton className="h-4 w-48 md:w-64" />
        </div>
        <Skeleton className="h-10 w-24 md:w-32" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 md:h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="lg:col-span-2 h-48 md:h-64 rounded-xl" />
        <Skeleton className="lg:col-span-1 h-48 md:h-64 rounded-xl" />
      </div>
    </div>
  );
}
