import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, LogOut, Trophy, Target, Calendar } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

interface ProfileData {
  name: string | null;
  email: string | null;
  role: "admin" | "user" | null;
  quizzesCreated?: number;
  quizzesPlayed?: number;
  totalScore?: number;
  accuracy?: number;
}

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: user } = await api.get("/auth/me");
      const role = localStorage.getItem("userType") as "admin" | "user" || "user";
      
      let quizzesCreated = 0;
      
      if (role === "admin") {
        try {
           const { data: quizzes } = await api.get("/quizzes");
           quizzesCreated = quizzes.length;
        } catch(e) {}
      }

      setProfile({
        name: user.fullName || user.email?.split('@')[0] || "User",
        email: user.email,
        role,
        quizzesCreated,
        quizzesPlayed: 0,
        totalScore: 0,
        accuracy: 0
      });
    } catch (error: any) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
      navigate("/auth");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Logged out successfully");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-primary flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-primary p-4">
      <div className="max-w-2xl mx-auto animate-scale-in">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        <Card className="p-8 shadow-neumorphic gradient-card border-0">
          <div className="text-center mb-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary mx-auto mb-4 flex items-center justify-center text-4xl font-bold text-white shadow-lg">
              {profile?.name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || "?"}
            </div>
            <h1 className="text-3xl font-bold mb-2">{profile?.name || "User"}</h1>
            <p className="text-muted-foreground">{profile?.email}</p>
            <div className="mt-4">
              <span className="inline-block px-4 py-1 rounded-full bg-primary/20 text-primary font-medium">
                {profile?.role === "admin" ? "Quiz Creator" : "Participant"}
              </span>
            </div>
          </div>

          {profile?.role === "admin" ? (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-accent/20">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Quizzes Created</h3>
                </div>
                <p className="text-3xl font-bold">{profile.quizzesCreated}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-6 rounded-2xl bg-accent/20 text-center">
                <Calendar className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-1">Quizzes Played</p>
                <p className="text-2xl font-bold">{profile?.quizzesPlayed || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-accent/20 text-center">
                <Trophy className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-1">Total Score</p>
                <p className="text-2xl font-bold">{profile?.totalScore || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-accent/20 text-center">
                <Target className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-1">Accuracy</p>
                <p className="text-2xl font-bold">{profile?.accuracy || 0}%</p>
              </div>
            </div>
          )}

          <div className="mt-8">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full rounded-2xl h-12 font-semibold"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
