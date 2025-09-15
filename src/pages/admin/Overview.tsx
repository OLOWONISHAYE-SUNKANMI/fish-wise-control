import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, Brain, Eye, TrendingUp, Activity, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Stats {
  totalDatasets: number;
  totalModels: number;
  totalPredictions: number;
  trainedModels: number;
  accurateModels: number;
  recentActivity: number;
}

const Overview = () => {
  const [stats, setStats] = useState<Stats>({
    totalDatasets: 0,
    totalModels: 0,
    totalPredictions: 0,
    trainedModels: 0,
    accurateModels: 0,
    recentActivity: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch datasets count
      const { count: datasetsCount } = await supabase
        .from('datasets')
        .select('*', { count: 'exact', head: true });

      // Fetch models count
      const { count: modelsCount } = await supabase
        .from('models')
        .select('*', { count: 'exact', head: true });

      // Fetch predictions count
      const { count: predictionsCount } = await supabase
        .from('predictions')
        .select('*', { count: 'exact', head: true });

      // Fetch trained models count
      const { count: trainedModelsCount } = await supabase
        .from('models')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed');

      // Fetch accurate models (>80% accuracy)
      const { count: accurateModelsCount } = await supabase
        .from('models')
        .select('*', { count: 'exact', head: true })
        .gte('accuracy', 0.8);

      // Fetch recent activity (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { count: recentActivityCount } = await supabase
        .from('predictions')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString());

      setStats({
        totalDatasets: datasetsCount || 0,
        totalModels: modelsCount || 0,
        totalPredictions: predictionsCount || 0,
        trainedModels: trainedModelsCount || 0,
        accurateModels: accurateModelsCount || 0,
        recentActivity: recentActivityCount || 0,
      });
    } catch (error: any) {
      toast({
        title: "Error fetching statistics",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Datasets",
      value: stats.totalDatasets,
      description: "Uploaded datasets for training",
      icon: Database,
      color: "text-primary",
    },
    {
      title: "ML Models",
      value: stats.totalModels,
      description: "Created machine learning models",
      icon: Brain,
      color: "text-accent",
    },
    {
      title: "Predictions Made",
      value: stats.totalPredictions,
      description: "Total fish classifications",
      icon: Eye,
      color: "text-success",
    },
    {
      title: "Trained Models",
      value: stats.trainedModels,
      description: "Successfully trained models",
      icon: TrendingUp,
      color: "text-warning",
    },
    {
      title: "High Accuracy Models",
      value: stats.accurateModels,
      description: "Models with >80% accuracy",
      icon: Activity,
      color: "text-success",
    },
    {
      title: "Recent Activity",
      value: stats.recentActivity,
      description: "Predictions in last 7 days",
      icon: FileText,
      color: "text-primary",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 w-4 bg-muted rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded animate-pulse mb-1" />
                <div className="h-3 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          Welcome to the Fish Classification ML Admin Dashboard
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
            <CardDescription>Current system health and performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Database Connection</span>
              <span className="text-sm text-success">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">ML Service</span>
              <span className="text-sm text-success">Running</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Storage</span>
              <span className="text-sm text-success">Available</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              • Upload new training datasets
            </p>
            <p className="text-sm text-muted-foreground">
              • Train models with new data
            </p>
            <p className="text-sm text-muted-foreground">
              • Review model performance metrics
            </p>
            <p className="text-sm text-muted-foreground">
              • Monitor user predictions
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;