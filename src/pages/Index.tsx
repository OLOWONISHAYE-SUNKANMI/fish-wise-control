import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Fish, Brain, Database, Eye, TrendingUp, LogIn } from 'lucide-react';

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const features = [
    {
      icon: Database,
      title: "Dataset Management",
      description: "Upload and manage fish datasets including CSV files and image archives for training ML models."
    },
    {
      icon: Brain,
      title: "Model Training",
      description: "Train machine learning models with various algorithms like Random Forest, Neural Networks, and CNNs."
    },
    {
      icon: TrendingUp,
      title: "Performance Metrics",
      description: "Monitor model accuracy, precision, recall, F1-score, and confusion matrices in real-time."
    },
    {
      icon: Eye,
      title: "Prediction Management",
      description: "View and analyze all fish classifications made by users with confidence scores and details."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <Fish className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Fish Classification ML
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Advanced machine learning dashboard for fish species classification. 
            Manage datasets, train models, and monitor predictions with powerful analytics.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => navigate('/auth')}>
              <LogIn className="mr-2 h-5 w-5" />
              Access Admin Dashboard
            </Button>
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto mb-4 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Stats Section */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">System Capabilities</CardTitle>
            <CardDescription>
              Built for scalable fish species classification and analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-primary mb-2">100+</div>
                <p className="text-muted-foreground">Fish Species</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent mb-2">95%</div>
                <p className="text-muted-foreground">Accuracy Rate</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-success mb-2">24/7</div>
                <p className="text-muted-foreground">Monitoring</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
