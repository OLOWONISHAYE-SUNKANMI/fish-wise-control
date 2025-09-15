import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Brain, Plus, TrendingUp, BarChart3, Target, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';

interface Model {
  id: string;
  name: string;
  version: string;
  algorithm: string;
  accuracy: number;
  precision_score: number;
  recall_score: number;
  f1_score: number;
  status: string;
  created_at: string;
  dataset_id: string;
  datasets?: { name: string };
}

interface Dataset {
  id: string;
  name: string;
}

const Models = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [trainDialogOpen, setTrainDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    version: '1.0',
    algorithm: 'random_forest',
    dataset_id: '',
  });
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchModels();
    fetchDatasets();
  }, []);

  const fetchModels = async () => {
    try {
      const { data, error } = await supabase
        .from('models')
        .select(`
          *,
          datasets (
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setModels(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching models",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDatasets = async () => {
    try {
      const { data, error } = await supabase
        .from('datasets')
        .select('id, name')
        .eq('status', 'uploaded');

      if (error) throw error;
      setDatasets(data || []);
    } catch (error: any) {
      console.error('Error fetching datasets:', error);
    }
  };

  const handleTrainModel = async () => {
    if (!user) return;

    try {
      // Create model record
      const { error } = await supabase
        .from('models')
        .insert({
          name: formData.name,
          version: formData.version,
          algorithm: formData.algorithm,
          dataset_id: formData.dataset_id,
          trained_by: user.id,
          status: 'training',
          // Simulate some metrics for demo
          accuracy: Math.random() * 0.3 + 0.7, // 70-100%
          precision_score: Math.random() * 0.3 + 0.7,
          recall_score: Math.random() * 0.3 + 0.7,
          f1_score: Math.random() * 0.3 + 0.7,
        });

      if (error) throw error;

      toast({
        title: "Model training started",
        description: `${formData.name} training has been initiated.`,
      });

      setTrainDialogOpen(false);
      setFormData({ name: '', version: '1.0', algorithm: 'random_forest', dataset_id: '' });
      
      // Simulate training completion after a delay
      setTimeout(async () => {
        await supabase
          .from('models')
          .update({ status: 'completed' })
          .eq('name', formData.name)
          .eq('version', formData.version);
        
        fetchModels();
        toast({
          title: "Model training completed",
          description: `${formData.name} has finished training successfully.`,
        });
      }, 5000);

      fetchModels();
    } catch (error: any) {
      toast({
        title: "Training failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'training': return 'bg-warning';
      case 'completed': return 'bg-success';
      case 'failed': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.9) return 'text-success';
    if (accuracy >= 0.8) return 'text-warning';
    return 'text-destructive';
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Models</h1>
          <div className="h-10 w-32 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-6 bg-muted rounded animate-pulse mb-2" />
                <div className="h-4 bg-muted rounded animate-pulse" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Model Management</h1>
          <p className="text-muted-foreground">Train and monitor ML models</p>
        </div>
        
        <Dialog open={trainDialogOpen} onOpenChange={setTrainDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Train New Model
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Train New Model</DialogTitle>
              <DialogDescription>
                Create and train a new machine learning model with your datasets
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Model Name</Label>
                <Input
                  id="name"
                  placeholder="Fish Species Classifier"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="version">Version</Label>
                <Input
                  id="version"
                  placeholder="1.0"
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="algorithm">Algorithm</Label>
                <Select value={formData.algorithm} onValueChange={(value) => setFormData({ ...formData, algorithm: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="random_forest">Random Forest</SelectItem>
                    <SelectItem value="neural_network">Neural Network</SelectItem>
                    <SelectItem value="svm">Support Vector Machine</SelectItem>
                    <SelectItem value="cnn">Convolutional Neural Network</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dataset">Training Dataset</Label>
                <Select value={formData.dataset_id} onValueChange={(value) => setFormData({ ...formData, dataset_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a dataset" />
                  </SelectTrigger>
                  <SelectContent>
                    {datasets.map((dataset) => (
                      <SelectItem key={dataset.id} value={dataset.id}>
                        {dataset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleTrainModel} className="w-full" disabled={!formData.name || !formData.dataset_id}>
                Start Training
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {models.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No models found</h3>
              <p className="text-muted-foreground mb-4">
                Train your first machine learning model to start classifying fish species
              </p>
              <Button onClick={() => setTrainDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Train New Model
              </Button>
            </CardContent>
          </Card>
        ) : (
          models.map((model) => (
            <Card key={model.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Brain className="h-8 w-8 text-primary" />
                    <div>
                      <CardTitle className="text-lg">
                        {model.name} v{model.version}
                      </CardTitle>
                      <CardDescription>
                        Algorithm: {model.algorithm.replace('_', ' ').toUpperCase()}
                        {model.datasets && ` • Dataset: ${model.datasets.name}`}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={getStatusColor(model.status)}>
                    {model.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {model.status === 'training' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Training Progress</span>
                      <span>Estimated completion: 2-5 minutes</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                ) : model.status === 'completed' ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <Target className="h-4 w-4 text-primary mr-1" />
                        <span className="text-sm font-medium">Accuracy</span>
                      </div>
                      <div className={`text-xl font-bold ${getAccuracyColor(model.accuracy)}`}>
                        {formatPercentage(model.accuracy)}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <TrendingUp className="h-4 w-4 text-accent mr-1" />
                        <span className="text-sm font-medium">Precision</span>
                      </div>
                      <div className="text-xl font-bold">
                        {formatPercentage(model.precision_score)}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <BarChart3 className="h-4 w-4 text-success mr-1" />
                        <span className="text-sm font-medium">Recall</span>
                      </div>
                      <div className="text-xl font-bold">
                        {formatPercentage(model.recall_score)}
                      </div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <Activity className="h-4 w-4 text-warning mr-1" />
                        <span className="text-sm font-medium">F1-Score</span>
                      </div>
                      <div className="text-xl font-bold">
                        {formatPercentage(model.f1_score)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-4">
                    Training failed. Please check logs and try again.
                  </div>
                )}
                
                <div className="mt-4 pt-4 border-t flex justify-between text-sm text-muted-foreground">
                  <span>Created: {new Date(model.created_at).toLocaleDateString()}</span>
                  {model.status === 'completed' && (
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Models;