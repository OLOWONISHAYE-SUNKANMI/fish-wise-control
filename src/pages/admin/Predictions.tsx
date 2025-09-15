import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Eye, Filter, Download, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Prediction {
  id: string;
  predicted_species: string;
  confidence: number;
  image_url?: string;
  input_data: any;
  created_at: string;
  models?: {
    name: string;
    version: string;
  };
}

const Predictions = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [filteredPredictions, setFilteredPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchPredictions();
  }, []);

  useEffect(() => {
    filterPredictions();
  }, [predictions, searchTerm, confidenceFilter]);

  const fetchPredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('predictions')
        .select(`
          *,
          models (
            name,
            version
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setPredictions(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching predictions",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterPredictions = () => {
    let filtered = predictions;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(prediction =>
        prediction.predicted_species.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by confidence level
    if (confidenceFilter !== 'all') {
      const confidenceThreshold = parseFloat(confidenceFilter);
      filtered = filtered.filter(prediction => prediction.confidence >= confidenceThreshold);
    }

    setFilteredPredictions(filtered);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'bg-success';
    if (confidence >= 0.7) return 'bg-warning';
    return 'bg-destructive';
  };

  const formatConfidence = (confidence: number) => {
    return `${(confidence * 100).toFixed(1)}%`;
  };

  const exportPredictions = () => {
    const csvContent = [
      ['ID', 'Species', 'Confidence', 'Model', 'Date'].join(','),
      ...filteredPredictions.map(prediction => [
        prediction.id,
        prediction.predicted_species,
        formatConfidence(prediction.confidence),
        prediction.models ? `${prediction.models.name} v${prediction.models.version}` : 'Unknown',
        new Date(prediction.created_at).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fish_predictions.csv';
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Predictions have been exported to CSV file.",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Predictions</h1>
          <div className="h-10 w-32 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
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
          <h1 className="text-3xl font-bold">Prediction Management</h1>
          <p className="text-muted-foreground">Monitor and analyze fish classifications</p>
        </div>
        
        <Button onClick={exportPredictions}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by species name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Confidence Levels</SelectItem>
                  <SelectItem value="0.9">High Confidence (90%+)</SelectItem>
                  <SelectItem value="0.7">Medium Confidence (70%+)</SelectItem>
                  <SelectItem value="0.5">Low Confidence (50%+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{filteredPredictions.length}</div>
            <p className="text-xs text-muted-foreground">Total Predictions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {filteredPredictions.filter(p => p.confidence >= 0.9).length}
            </div>
            <p className="text-xs text-muted-foreground">High Confidence</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {new Set(filteredPredictions.map(p => p.predicted_species)).size}
            </div>
            <p className="text-xs text-muted-foreground">Unique Species</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {filteredPredictions.length > 0 
                ? `${(filteredPredictions.reduce((acc, p) => acc + p.confidence, 0) / filteredPredictions.length * 100).toFixed(1)}%`
                : '0%'
              }
            </div>
            <p className="text-xs text-muted-foreground">Avg Confidence</p>
          </CardContent>
        </Card>
      </div>

      {/* Predictions List */}
      <div className="grid gap-4">
        {filteredPredictions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No predictions found</h3>
              <p className="text-muted-foreground">
                {searchTerm || confidenceFilter !== 'all' 
                  ? 'Try adjusting your filters to see more results'
                  : 'No fish classifications have been made yet'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredPredictions.map((prediction) => (
            <Card key={prediction.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    {prediction.image_url && (
                      <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
                        <img
                          src={prediction.image_url}
                          alt="Fish"
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).parentElement!.innerHTML = 
                              '<Eye class="h-8 w-8 text-muted-foreground" />';
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold capitalize">
                          {prediction.predicted_species.replace('_', ' ')}
                        </h3>
                        <Badge className={getConfidenceColor(prediction.confidence)}>
                          {formatConfidence(prediction.confidence)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Model:</span>
                          <p>
                            {prediction.models 
                              ? `${prediction.models.name} v${prediction.models.version}`
                              : 'Unknown Model'
                            }
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Date:</span>
                          <p>{new Date(prediction.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      {prediction.input_data && (
                        <div className="mt-3 p-3 bg-muted/50 rounded-md">
                          <span className="text-sm font-medium">Input Features:</span>
                          <pre className="text-xs text-muted-foreground mt-1 overflow-x-auto">
                            {JSON.stringify(prediction.input_data, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Predictions;