
import React, { useState, useEffect } from 'react';
import { Group, User } from '@/types';
import Header from '@/components/Header';
import GroupCard from '@/components/GroupCard';
import GroupDetailPage from '@/components/GroupDetailPage';
import AITripPredictor from '@/components/AITripPredictor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Search, Brain, TrendingUp, Users, DollarSign, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAIPredictor, setShowAIPredictor] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    members: ['']
  });

  // Mock data for demo
  useEffect(() => {
    const mockGroups: Group[] = [
      {
        id: '1',
        name: 'Thailand Adventure 2024',
        description: 'Epic beach and adventure trip with college friends',
        members: [
          { id: '1', name: 'John Doe' },
          { id: '2', name: 'Sarah Wilson' },
          { id: '3', name: 'Mike Chen' },
          { id: '4', name: 'Emma Davis' }
        ],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20'),
        totalExpenses: 2850.75,
        currency: 'USD'
      },
      {
        id: '2',
        name: 'NYC Food Tour',
        description: 'Weekend food exploration in Manhattan',
        members: [
          { id: '1', name: 'John Doe' },
          { id: '5', name: 'Alex Johnson' },
          { id: '6', name: 'Lisa Brown' }
        ],
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-03'),
        totalExpenses: 680.50,
        currency: 'USD'
      }
    ];
    setGroups(mockGroups);
  }, []);

  const handleCreateGroup = () => {
    if (!newGroup.name) {
      toast({
        title: "Group name required",
        description: "Please enter a name for your group",
        variant: "destructive"
      });
      return;
    }

    const group: Group = {
      id: Date.now().toString(),
      name: newGroup.name,
      description: newGroup.description,
      members: newGroup.members
        .filter(name => name.trim())
        .map((name, index) => ({
          id: `user-${Date.now()}-${index}`,
          name: name.trim()
        })),
      createdAt: new Date(),
      updatedAt: new Date(),
      totalExpenses: 0,
      currency: 'USD'
    };

    setGroups(prev => [group, ...prev]);
    setNewGroup({ name: '', description: '', members: [''] });
    setShowCreateGroup(false);
    
    toast({
      title: "Group created!",
      description: `"${group.name}" has been created successfully`,
    });
  };

  const addMemberField = () => {
    setNewGroup(prev => ({
      ...prev,
      members: [...prev.members, '']
    }));
  };

  const updateMember = (index: number, value: string) => {
    setNewGroup(prev => ({
      ...prev,
      members: prev.members.map((member, i) => i === index ? value : member)
    }));
  };

  const removeMember = (index: number) => {
    if (newGroup.members.length > 1) {
      setNewGroup(prev => ({
        ...prev,
        members: prev.members.filter((_, i) => i !== index)
      }));
    }
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Mock balances for demo
  const getGroupBalance = (groupId: string) => {
    const balances: { [key: string]: number } = {
      '1': -45.25,
      '2': 23.50
    };
    return balances[groupId] || 0;
  };

  // Show group detail page if a group is selected
  if (selectedGroup) {
    return (
      <GroupDetailPage
        group={selectedGroup}
        onBack={() => setSelectedGroup(null)}
        currentUserId={selectedGroup.members[0]?.id}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <Header 
        onCreateGroup={() => setShowCreateGroup(true)}
        onOpenAIPredictor={() => setShowAIPredictor(true)}
      />

      <main className="container mx-auto px-4 py-8">
        {groups.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="max-w-2xl mx-auto space-y-8">
              <div className="space-y-4">
                <div className="p-4 bg-primary-gradient rounded-full w-20 h-20 mx-auto flex items-center justify-center shadow-glow">
                  <TrendingUp className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-primary-gradient">
                  Welcome to Fairshare
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg mx-auto">
                  The intelligent way to split trip expenses with AI-powered predictions and smart settlements
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <Users className="h-8 w-8 mx-auto text-primary" />
                  <h3 className="font-semibold">Create Groups</h3>
                  <p className="text-sm text-muted-foreground">
                    Organize your trips with friends and family
                  </p>
                </div>
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <DollarSign className="h-8 w-8 mx-auto text-green-600" />
                  <h3 className="font-semibold">Track Expenses</h3>
                  <p className="text-sm text-muted-foreground">
                    Add expenses and automatically calculate splits
                  </p>
                </div>
                <div className="bg-card p-6 rounded-xl shadow-sm border text-center space-y-3">
                  <Brain className="h-8 w-8 mx-auto text-ai-primary" />
                  <h3 className="font-semibold">AI Predictions</h3>
                  <p className="text-sm text-muted-foreground">
                    Get smart cost estimates for your trips
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => setShowCreateGroup(true)}
                  size="lg"
                  className="bg-primary-gradient hover:opacity-90 shadow-glow text-lg px-8 py-6"
                >
                  <PlusCircle className="h-5 w-5 mr-2" />
                  Create Your First Group
                </Button>
                <Button
                  onClick={() => setShowAIPredictor(true)}
                  variant="outline"
                  size="lg"
                  className="border-ai-primary/50 text-ai-primary hover:bg-ai-primary/10 text-lg px-8 py-6"
                >
                  <Brain className="h-5 w-5 mr-2" />
                  Try AI Predictor
                </Button>
              </div>

              <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>AI-powered expense predictions</span>
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">Your Trip Groups</h1>
                <p className="text-muted-foreground">Manage expenses and settle up with friends</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search groups..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button
                  onClick={() => setShowAIPredictor(true)}
                  variant="outline"
                  className="hidden sm:inline-flex hover:bg-ai-primary/10 hover:border-ai-primary/50 hover:text-ai-primary"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  AI Predictor
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  balance={getGroupBalance(group.id)}
                  onSelect={(group) => {
                    setSelectedGroup(group);
                  }}
                />
              ))}
            </div>

            {filteredGroups.length === 0 && searchQuery && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No groups found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or create a new group
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Create Group Dialog */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <PlusCircle className="h-5 w-5" />
              <span>Create New Group</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="groupName">Group Name</Label>
              <Input
                id="groupName"
                placeholder="e.g., Bali Adventure 2024"
                value={newGroup.name}
                onChange={(e) => setNewGroup(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="groupDescription">Description (Optional)</Label>
              <Textarea
                id="groupDescription"
                placeholder="Brief description of your trip..."
                value={newGroup.description}
                onChange={(e) => setNewGroup(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Group Members</Label>
              {newGroup.members.map((member, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    placeholder="Member name"
                    value={member}
                    onChange={(e) => updateMember(index, e.target.value)}
                  />
                  {newGroup.members.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeMember(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={addMemberField}
                className="w-full"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateGroup(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateGroup}
                className="bg-primary-gradient hover:opacity-90"
              >
                Create Group
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Trip Predictor */}
      {showAIPredictor && (
        <AITripPredictor onClose={() => setShowAIPredictor(false)} />
      )}
    </div>
  );
};

export default Index;
