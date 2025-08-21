
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Brain, TrendingUp, DollarSign, Users, Calendar, MapPin, Lightbulb, Loader2 } from 'lucide-react';
import { TripPredictionInput, AITripPrediction } from '@/types';

interface AITripPredictorProps {
  onClose: () => void;
}

const AITripPredictor: React.FC<AITripPredictorProps> = ({ onClose }) => {
  const [input, setInput] = useState<TripPredictionInput>({
    numberOfPeople: 4,
    destination: '',
    duration: 7,
    activities: [],
    demographics: {
      averageAge: 25,
      genderMix: 'mixed'
    }
  });
  
  const [prediction, setPrediction] = useState<AITripPrediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const activityOptions = [
    'Sightseeing', 'Adventure Sports', 'Beach/Pool', 'Museums', 'Nightlife',
    'Shopping', 'Food Tours', 'Nature/Hiking', 'Cultural Events', 'Relaxation'
  ];

  const popularDestinations = [
    'New York, USA', 'Paris, France', 'Tokyo, Japan', 'London, UK', 'Dubai, UAE',
    'Bangkok, Thailand', 'Rome, Italy', 'Barcelona, Spain', 'Amsterdam, Netherlands', 'Sydney, Australia'
  ];

  const generatePrediction = async () => {
    setIsLoading(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock AI prediction based on inputs
    const basePerDay = getBaseCostPerDay(input.destination);
    const activityMultiplier = getActivityMultiplier(input.activities);
    const groupSizeDiscount = Math.max(0.8, 1 - (input.numberOfPeople - 1) * 0.05);
    
    const dailyCost = basePerDay * activityMultiplier * groupSizeDiscount;
    const totalCost = dailyCost * input.duration * input.numberOfPeople;
    
    const mockPrediction: AITripPrediction = {
      totalCost,
      perPersonCost: totalCost / input.numberOfPeople,
      breakdown: {
        accommodation: totalCost * 0.35,
        food: totalCost * 0.30,
        transport: totalCost * 0.15,
        entertainment: totalCost * 0.12,
        shopping: totalCost * 0.06,
        other: totalCost * 0.02
      },
      confidence: Math.random() * 0.3 + 0.7, // 70-100%
      recommendations: generateRecommendations(input)
    };
    
    setPrediction(mockPrediction);
    setIsLoading(false);
  };

  const getBaseCostPerDay = (destination: string): number => {
    const costs: { [key: string]: number } = {
      'new york': 200,
      'paris': 150,
      'tokyo': 180,
      'london': 170,
      'dubai': 160,
      'bangkok': 80,
      'rome': 130,
      'barcelona': 120,
      'amsterdam': 140,
      'sydney': 160
    };
    
    const key = destination.toLowerCase().split(',')[0];
    return costs[key] || 100;
  };

  const getActivityMultiplier = (activities: string[]): number => {
    const expensiveActivities = ['Adventure Sports', 'Nightlife', 'Shopping'];
    const expensiveCount = activities.filter(a => expensiveActivities.includes(a)).length;
    return 1 + (expensiveCount * 0.2);
  };

  const generateRecommendations = (input: TripPredictionInput): string[] => {
    const recommendations = [];
    
    if (input.numberOfPeople >= 6) {
      recommendations.push('Consider booking group accommodations for better rates');
    }
    
    if (input.activities.includes('Shopping')) {
      recommendations.push('Set aside 15-20% of budget for shopping and souvenirs');
    }
    
    if (input.duration > 10) {
      recommendations.push('Book accommodations with kitchen facilities to save on food costs');
    }
    
    recommendations.push('Use public transport and group travel cards for savings');
    recommendations.push('Book activities in advance for early bird discounts');
    
    return recommendations;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-scale-in">
        <CardHeader className="bg-ai-gradient text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="relative z-10">
            <CardTitle className="flex items-center space-x-3 text-xl">
              <Brain className="h-6 w-6 animate-pulse-ai" />
              <span>AI Trip Expense Predictor</span>
            </CardTitle>
            <p className="text-white/90 mt-2">
              Get smart predictions for your trip expenses based on destination, group size, and activities
            </p>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          {!prediction ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="destination" className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>Destination</span>
                  </Label>
                  <Select value={input.destination} onValueChange={(value) => setInput(prev => ({ ...prev, destination: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                    <SelectContent>
                      {popularDestinations.map(dest => (
                        <SelectItem key={dest} value={dest}>{dest}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="people" className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span>People</span>
                    </Label>
                    <Input
                      id="people"
                      type="number"
                      min="1"
                      max="20"
                      value={input.numberOfPeople}
                      onChange={(e) => setInput(prev => ({ ...prev, numberOfPeople: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Days</span>
                    </Label>
                    <Input
                      id="duration"
                      type="number"
                      min="1"
                      max="365"
                      value={input.duration}
                      onChange={(e) => setInput(prev => ({ ...prev, duration: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Demographics</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Average Age</Label>
                      <Input
                        id="age"
                        type="number"
                        min="18"
                        max="80"
                        value={input.demographics.averageAge}
                        onChange={(e) => setInput(prev => ({ 
                          ...prev, 
                          demographics: { ...prev.demographics, averageAge: parseInt(e.target.value) || 25 }
                        }))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Group Mix</Label>
                      <Select 
                        value={input.demographics.genderMix} 
                        onValueChange={(value: 'mixed' | 'male' | 'female') => 
                          setInput(prev => ({ 
                            ...prev, 
                            demographics: { ...prev.demographics, genderMix: value }
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mixed">Mixed</SelectItem>
                          <SelectItem value="male">Mostly Male</SelectItem>
                          <SelectItem value="female">Mostly Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Planned Activities</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {activityOptions.map(activity => (
                      <Badge
                        key={activity}
                        variant={input.activities.includes(activity) ? "default" : "outline"}
                        className="cursor-pointer justify-center p-2 hover:bg-primary/10 transition-colors"
                        onClick={() => {
                          setInput(prev => ({
                            ...prev,
                            activities: prev.activities.includes(activity)
                              ? prev.activities.filter(a => a !== activity)
                              : [...prev.activities, activity]
                          }));
                        }}
                      >
                        {activity}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Budget Limit (Optional)</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="Enter max budget..."
                    value={input.budget || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, budget: e.target.value ? parseInt(e.target.value) : undefined }))}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-ai-gradient">Trip Cost Prediction</h3>
                <p className="text-muted-foreground">
                  Based on {input.numberOfPeople} people visiting {input.destination} for {input.duration} days
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                  <CardContent className="p-4 text-center">
                    <DollarSign className="h-8 w-8 mx-auto text-green-600 mb-2" />
                    <div className="text-2xl font-bold text-green-700">
                      {formatCurrency(prediction.totalCost)}
                    </div>
                    <p className="text-sm text-green-600">Total Trip Cost</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                  <CardContent className="p-4 text-center">
                    <Users className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                    <div className="text-2xl font-bold text-blue-700">
                      {formatCurrency(prediction.perPersonCost)}
                    </div>
                    <p className="text-sm text-blue-600">Per Person</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                    <div className="text-2xl font-bold text-purple-700">
                      {Math.round(prediction.confidence * 100)}%
                    </div>
                    <p className="text-sm text-purple-600">Confidence</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Cost Breakdown</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(prediction.breakdown).map(([category, amount]) => (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full expense-${category}`}></div>
                          <span className="capitalize font-medium">{category}</span>
                        </div>
                        <span className="font-semibold">{formatCurrency(amount)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-amber-700">
                    <Lightbulb className="h-5 w-5" />
                    <span>AI Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {prediction.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2 text-amber-700">
                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {!prediction ? (
              <Button 
                onClick={generatePrediction} 
                disabled={!input.destination || isLoading}
                className="bg-ai-gradient hover:opacity-90 shadow-ai-glow"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="h-4 w-4 mr-2" />
                    Generate Prediction
                  </>
                )}
              </Button>
            ) : (
              <Button 
                onClick={() => setPrediction(null)}
                className="bg-primary-gradient hover:opacity-90"
              >
                New Prediction
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AITripPredictor;
