import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Plus, Users, Receipt, BarChart3, Settings, Calendar, Target, TrendingUp, Brain, Globe, Camera, Trophy } from 'lucide-react';
import { Group, Expense, Balance, User } from '@/types';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import SettlementView from './SettlementView';
import BudgetMonitor from './BudgetMonitor';
import AnalyticsDashboard from './AnalyticsDashboard';
import AITripPredictor from './AITripPredictor';
import CurrencyConverter from './CurrencyConverter';
import ReceiptScanner from './ReceiptScanner';
import GamificationSystem from './GamificationSystem';
import { SettlementOptimizer } from '@/utils/settlementOptimizer';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface GroupDetailPageProps {
  group: Group;
  onBack: () => void;
  currentUserId?: string;
}

const GroupDetailPage: React.FC<GroupDetailPageProps> = ({
  group,
  onBack,
  currentUserId = group.members[0]?.id
}) => {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showAIPredictor, setShowAIPredictor] = useState(false);
  const [showReceiptScanner, setShowReceiptScanner] = useState(false);
  const [activeTab, setActiveTab] = useState('expenses');

  // Mock expense data for demo
  useEffect(() => {
    const mockExpenses: Expense[] = [
      {
        id: '1',
        groupId: group.id,
        description: 'Dinner at Beach Restaurant',
        amount: 180.50,
        currency: 'USD',
        category: 'food',
        paidBy: group.members[0]?.id || '',
        splitBetween: group.members.map(m => m.id),
        date: new Date('2024-01-16'),
        createdAt: new Date('2024-01-16')
      },
      {
        id: '2',
        groupId: group.id,
        description: 'Taxi to Airport',
        amount: 45.00,
        currency: 'USD',
        category: 'transport',
        paidBy: group.members[1]?.id || '',
        splitBetween: group.members.map(m => m.id),
        date: new Date('2024-01-18'),
        createdAt: new Date('2024-01-18')
      },
      {
        id: '3',
        groupId: group.id,
        description: 'Hotel Booking',
        amount: 320.00,
        currency: 'USD',
        category: 'accommodation',
        paidBy: group.members[0]?.id || '',
        splitBetween: group.members.map(m => m.id),
        date: new Date('2024-01-15'),
        createdAt: new Date('2024-01-15')
      },
      {
        id: '4',
        groupId: group.id,
        description: 'Museum Tickets',
        amount: 120.00,
        currency: 'USD',
        category: 'entertainment',
        paidBy: group.members[2]?.id || '',
        splitBetween: group.members.map(m => m.id),
        date: new Date('2024-01-17'),
        createdAt: new Date('2024-01-17')
      },
      {
        id: '5',
        groupId: group.id,
        description: 'Local Market Shopping',
        amount: 85.75,
        currency: 'USD',
        category: 'shopping',
        paidBy: group.members[1]?.id || '',
        splitBetween: group.members.map(m => m.id),
        date: new Date('2024-01-19'),
        createdAt: new Date('2024-01-19')
      }
    ];
    
    setExpenses(mockExpenses);
  }, [group]);

  // Calculate balances whenever expenses change
  useEffect(() => {
    const calculatedBalances = SettlementOptimizer.calculateBalances(
      expenses,
      group.members.map(m => m.id)
    );
    setBalances(calculatedBalances);
  }, [expenses, group.members]);

  const handleAddExpense = (newExpense: Omit<Expense, 'id' | 'createdAt'>) => {
    const expense: Expense = {
      ...newExpense,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    
    setExpenses(prev => [expense, ...prev]);
  };

  const handleDeleteExpense = (expenseId: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== expenseId));
    toast({
      title: "Expense deleted",
      description: "The expense has been removed successfully",
    });
  };

  const handleSettleUp = (settlement: any) => {
    toast({
      title: "Settlement recorded",
      description: `Payment from ${settlement.from} to ${settlement.to} has been marked as completed`,
    });
    // In a real app, this would update the settlement status
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const myBalance = balances.find(b => b.userId === currentUserId)?.amount || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      {/* Header */}
      <div className="bg-card border-b border-border/50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="p-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{group.name}</h1>
                <p className="text-muted-foreground">{group.description}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => setShowExpenseForm(true)}
                className="bg-primary-gradient hover:opacity-90 shadow-glow"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowReceiptScanner(true)}
                className="hidden sm:inline-flex hover:bg-indigo-50"
              >
                <Camera className="h-4 w-4 mr-2" />
                Scan Receipt
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowAIPredictor(true)}
                className="hidden lg:inline-flex hover:bg-ai-primary/10 hover:border-ai-primary/50"
              >
                <Brain className="h-4 w-4 mr-2" />
                AI Predictor
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Group Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold">${totalExpenses.toFixed(2)}</p>
                </div>
                <Receipt className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Your Balance</p>
                  <p className={`text-2xl font-bold ${myBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {myBalance >= 0 ? '+' : ''}${myBalance.toFixed(2)}
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Members</p>
                  <p className="text-2xl font-bold">{group.members.length}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Created</p>
                  <p className="text-sm font-bold">{format(group.createdAt, 'MMM d, yyyy')}</p>
                </div>
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Members List */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Group Members</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {group.members.map((member) => {
                const memberBalance = balances.find(b => b.userId === member.id)?.amount || 0;
                return (
                  <div key={member.id} className="flex items-center space-x-2 bg-muted/50 rounded-lg p-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-sm">
                        {member.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-sm">{member.name}</div>
                      <Badge 
                        variant={memberBalance >= 0 ? 'default' : 'destructive'}
                        className={`text-xs ${memberBalance >= 0 ? 'bg-green-600 hover:bg-green-700' : ''}`}
                      >
                        {memberBalance >= 0 ? '+' : ''}${memberBalance.toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="expenses" className="flex items-center space-x-2">
              <Receipt className="h-4 w-4" />
              <span className="hidden sm:inline">Expenses</span>
            </TabsTrigger>
            <TabsTrigger value="settlements" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Settlements</span>
            </TabsTrigger>
            <TabsTrigger value="budget" className="flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Budget</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="currency" className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Currency</span>
            </TabsTrigger>
            <TabsTrigger value="achievements" className="flex items-center space-x-2">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Rewards</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="expenses" className="space-y-4">
            <ExpenseList
              expenses={expenses}
              members={group.members}
              onDeleteExpense={handleDeleteExpense}
              currentUserId={currentUserId}
            />
          </TabsContent>

          <TabsContent value="settlements" className="space-y-4">
            <SettlementView
              balances={balances}
              members={group.members}
              onSettleUp={handleSettleUp}
            />
          </TabsContent>

          <TabsContent value="budget" className="space-y-4">
            <BudgetMonitor group={group} expenses={expenses} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <AnalyticsDashboard group={group} expenses={expenses} />
          </TabsContent>

          <TabsContent value="currency" className="space-y-4">
            <CurrencyConverter />
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            <GamificationSystem 
              user={group.members.find(m => m.id === currentUserId) || group.members[0]}
              groups={[group]}
              expenses={expenses}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Expense Form */}
      <ExpenseForm
        isOpen={showExpenseForm}
        onClose={() => setShowExpenseForm(false)}
        onSubmit={handleAddExpense}
        groupId={group.id}
        members={group.members}
        currentUserId={currentUserId}
      />

      {/* Receipt Scanner */}
      {showReceiptScanner && (
        <ReceiptScanner
          onExpenseDetected={(expenseData) => {
            // Pre-fill expense form with scanned data
            setShowExpenseForm(true);
          }}
          onClose={() => setShowReceiptScanner(false)}
        />
      )}

      {/* AI Trip Predictor */}
      {showAIPredictor && (
        <AITripPredictor onClose={() => setShowAIPredictor(false)} />
      )}
    </div>
  );
};

export default GroupDetailPage;