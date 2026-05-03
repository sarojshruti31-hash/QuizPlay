import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

const Auth = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<"admin" | "user">("user");

  useEffect(() => {
    // Check if token exists
    const token = localStorage.getItem("token");
    if (token) {
      const type = localStorage.getItem("userType") || "user";
      if (type === "admin") {
        navigate("/create");
      } else {
        navigate("/join");
      }
    }
  }, [navigate]);

  const handleEmailAuth = async (isSignUp: boolean) => {
    setLoading(true);
    try {
      if (isSignUp) {
        const { data } = await api.post('/auth/register', {
          email,
          password,
          fullName: fullName || email.split('@')[0]
        });
        
        localStorage.setItem("token", data.token);
        localStorage.setItem("userType", userType);
        toast.success("Account created! Welcome!");
        
        if (userType === "admin") {
          navigate("/create");
        } else {
          navigate("/join");
        }
      } else {
        const { data } = await api.post('/auth/login', {
          email,
          password,
        });
        
        localStorage.setItem("token", data.token);
        localStorage.setItem("userType", userType);
        
        toast.success("Welcome back!");
        
        if (userType === "admin") {
          navigate("/create");
        } else {
          navigate("/join");
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || error.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-primary flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-scale-in">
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
            <h1 className="text-3xl font-bold mb-2">Welcome to QuizPlay</h1>
            <p className="text-muted-foreground">Sign in to continue</p>
          </div>

          {/* User Type Selection */}
          <div className="mb-6">
            <Label className="text-sm font-medium mb-2 block">I am a:</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={userType === "user" ? "default" : "outline"}
                onClick={() => setUserType("user")}
                className="rounded-2xl"
              >
                Participant
              </Button>
              <Button
                variant={userType === "admin" ? "default" : "outline"}
                onClick={() => setUserType("admin")}
                className="rounded-2xl"
              >
                Quiz Creator
              </Button>
            </div>
          </div>

          {/* Email/Password Auth */}
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-2xl"
                  />
                </div>
                <Button
                  onClick={() => handleEmailAuth(false)}
                  disabled={loading || !email || !password}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl h-12 font-semibold"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  {loading ? "Signing In..." : "Sign In"}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="signup">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name (optional)</Label>
                  <Input
                    id="signup-name"
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-2xl"
                  />
                </div>
                <Button
                  onClick={() => handleEmailAuth(true)}
                  disabled={loading || !email || !password}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl h-12 font-semibold"
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  {loading ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
