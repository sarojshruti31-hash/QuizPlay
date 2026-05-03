import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Trophy, Medal, ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";

interface Player {
  id: string;
  name: string;
  score: number;
  accuracy: number;
  avgSpeed: number;
}

const Leaderboard = () => {
  const navigate = useNavigate();
  const [players, setPlayers] = useState<Player[]>([
    { id: "1", name: "Alice", score: 285, accuracy: 95, avgSpeed: 85 },
    { id: "2", name: "Bob", score: 270, accuracy: 90, avgSpeed: 80 },
    { id: "3", name: "Charlie", score: 255, accuracy: 85, avgSpeed: 75 },
    { id: "4", name: "Diana", score: 240, accuracy: 80, avgSpeed: 70 },
    { id: "5", name: "Eve", score: 225, accuracy: 75, avgSpeed: 65 },
  ]);

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setPlayers((prev) =>
        prev
          .map((player) => ({
            ...player,
            score: player.score + Math.floor(Math.random() * 20),
          }))
          .sort((a, b) => b.score - a.score)
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getRankColor = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-gold/20 to-gold/10 border-gold/30";
    if (rank === 2) return "bg-gradient-to-r from-silver/20 to-silver/10 border-silver/30";
    if (rank === 3) return "bg-gradient-to-r from-bronze/20 to-bronze/10 border-bronze/30";
    return "bg-card/50";
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-gold" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-silver" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-bronze" />;
    return <span className="text-lg font-bold text-muted-foreground">{rank}</span>;
  };

  const exportResults = () => {
    toast.success("Results exported successfully!");
  };

  const endQuiz = () => {
    toast.success("Quiz ended!");
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-primary p-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate("/create")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Quiz
        </Button>

        <Card className="p-8 shadow-neumorphic gradient-card border-0 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Live Leaderboard</h1>
              <p className="text-muted-foreground">Real-time player rankings</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={exportResults}
                variant="outline"
                className="shadow-neumorphic hover:shadow-xl rounded-2xl"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button
                onClick={endQuiz}
                className="bg-destructive hover:bg-destructive/90 text-white rounded-2xl"
              >
                End Quiz
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <div className="text-2xl font-bold text-primary">{players.length}</div>
              <div className="text-sm text-muted-foreground">Active Players</div>
            </div>
            <div className="p-4 bg-success/10 rounded-2xl">
              <div className="text-2xl font-bold text-success">
                {Math.round(players.reduce((acc, p) => acc + p.accuracy, 0) / players.length)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Accuracy</div>
            </div>
            <div className="p-4 bg-accent/20 rounded-2xl">
              <div className="text-2xl font-bold text-accent-foreground">
                {Math.round(players.reduce((acc, p) => acc + p.avgSpeed, 0) / players.length)}
              </div>
              <div className="text-sm text-muted-foreground">Avg Speed</div>
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="space-y-3">
            {players.map((player, index) => (
              <div
                key={player.id}
                className={`p-4 rounded-2xl border-2 ${getRankColor(
                  index + 1
                )} transition-all duration-500 hover:scale-[1.02] animate-slide-up`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="w-12 flex justify-center">
                    {getRankIcon(index + 1)}
                  </div>

                  {/* Player Name */}
                  <div className="flex-1">
                    <div className="font-semibold text-lg">{player.name}</div>
                  </div>

                  {/* Stats */}
                  <div className="hidden md:flex gap-6 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-success">{player.accuracy}%</div>
                      <div className="text-xs text-muted-foreground">Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-primary">{player.avgSpeed}</div>
                      <div className="text-xs text-muted-foreground">Speed</div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{player.score}</div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>
                </div>

                {/* Mobile Stats */}
                <div className="md:hidden flex justify-around mt-3 pt-3 border-t border-border">
                  <div className="text-center">
                    <div className="font-semibold text-success">{player.accuracy}%</div>
                    <div className="text-xs text-muted-foreground">Accuracy</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-primary">{player.avgSpeed}</div>
                    <div className="text-xs text-muted-foreground">Speed</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Live Indicator */}
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            Live updates every 3 seconds
          </div>
        </Card>

        {/* Quiz Info */}
        <Card className="p-6 shadow-neumorphic gradient-card border-0">
          <h3 className="font-semibold mb-4">Quiz Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Quiz Code:</span>
              <span className="ml-2 font-mono font-semibold">QB-462391</span>
            </div>
            <div>
              <span className="text-muted-foreground">Status:</span>
              <span className="ml-2 font-semibold text-success">● Active</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Leaderboard;
