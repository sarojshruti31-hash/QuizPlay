import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Copy, Trophy, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
  hint?: string;
  explanation?: string;
}

interface SavedQuiz {
  _id: string;
  title: string;
  description: string;
  category: string;
  createdAt: string;
  questionCount: number;
}

const CreateQuiz = () => {
  const navigate = useNavigate();
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDescription, setQuizDescription] = useState("");
  const [quizCategory, setQuizCategory] = useState("");
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: "1",
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      points: 100,
      hint: "",
      explanation: "",
    },
  ]);
  const [quizCode, setQuizCode] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [savedQuizzes, setSavedQuizzes] = useState<SavedQuiz[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchQuizHistory();
  }, []);

  const checkAuth = async () => {
    try {
      await api.get("/auth/me");
    } catch (error) {
      navigate("/auth");
    }
  };

  const fetchQuizHistory = async () => {
    try {
      const { data } = await api.get("/quizzes");
      setSavedQuizzes(data);
    } catch (error: any) {
      console.error("Error fetching quiz history:", error);
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      points: 100,
      hint: "",
      explanation: "",
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (id: string) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((q) => q.id !== id));
    }
  };

  const updateQuestion = (id: string, field: string, value: any) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptions = [...q.options];
          newOptions[optionIndex] = value;
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const saveQuizToDatabase = async () => {
    setIsLoading(true);
    try {
      const formattedQuestions = questions.map((q, index) => ({
        question_text: q.question,
        options: q.options,
        correct_answer_index: q.correctAnswer,
        points: q.points,
        hint: q.hint || null,
        explanation: q.explanation || null,
        order_index: index,
      }));

      // Create quiz
      const { data: quiz } = await api.post("/quizzes", {
        title: quizTitle,
        description: quizDescription,
        category: quizCategory,
        questions: formattedQuestions
      });

      // Create session
      const { data: session } = await api.post(`/quizzes/${quiz._id}/sessions`);

      setQuizCode(session.code);
      setSessionId(session._id);
      toast.success("Quiz saved and code generated!");
      fetchQuizHistory();
    } catch (error: any) {
      console.error("Error saving quiz:", error);
      toast.error(error.response?.data?.msg || error.message || "Failed to save quiz");
    } finally {
      setIsLoading(false);
    }
  };

  const startExistingQuiz = async (quizId: string) => {
    setIsLoading(true);
    try {
      // Create new session
      const { data: session } = await api.post(`/quizzes/${quizId}/sessions`);

      localStorage.setItem("activeSessionId", session._id);
      navigate("/leaderboard"); // wait, where was leaderboard before? Ah it's JoinQuiz or PlayQuiz? We'll see.
      toast.success(`New session started with code: ${session.code}`);
    } catch (error: any) {
      console.error("Error starting quiz:", error);
      toast.error("Failed to start quiz");
    } finally {
      setIsLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(quizCode);
    toast.success("Code copied to clipboard!");
  };

  const startQuiz = () => {
    localStorage.setItem("activeSessionId", sessionId);
    navigate("/leaderboard"); // Let's keep original routing
  };

  return (
    <div className="min-h-screen gradient-primary p-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        {showHistory && savedQuizzes.length > 0 && (
          <Card className="p-6 shadow-neumorphic gradient-card border-0 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Quiz History</h2>
              <Button variant="ghost" onClick={() => setShowHistory(false)}>
                Hide
              </Button>
            </div>
            <div className="space-y-3">
              {savedQuizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-accent/20"
                >
                  <div>
                    <h3 className="font-semibold">{quiz.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {quiz.questionCount} questions • {new Date(quiz.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    onClick={() => startExistingQuiz(quiz._id)}
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl"
                  >
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Start Again
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {!showHistory && savedQuizzes.length > 0 && (
          <Button
            variant="outline"
            onClick={() => setShowHistory(true)}
            className="mb-6 rounded-2xl"
          >
            View Quiz History ({savedQuizzes.length})
          </Button>
        )}

        <Card className="p-8 shadow-neumorphic gradient-card border-0 mb-6">
          <h1 className="text-3xl font-bold mb-6">Create Quiz</h1>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Quiz Title</Label>
              <Input
                id="title"
                placeholder="e.g., History Challenge"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                className="shadow-neumorphic-inset border-0 rounded-2xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of your quiz..."
                value={quizDescription}
                onChange={(e) => setQuizDescription(e.target.value)}
                className="shadow-neumorphic-inset border-0 rounded-2xl min-h-[80px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category (optional)</Label>
              <Input
                id="category"
                placeholder="e.g., Science, History, Math"
                value={quizCategory}
                onChange={(e) => setQuizCategory(e.target.value)}
                className="shadow-neumorphic-inset border-0 rounded-2xl"
              />
            </div>
          </div>
        </Card>

        {questions.map((q, qIndex) => (
          <Card
            key={q.id}
            className="p-6 shadow-neumorphic gradient-card border-0 mb-4 animate-slide-up"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Question {qIndex + 1}</h3>
              {questions.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeQuestion(q.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="space-y-4">
              <Input
                placeholder="Enter your question"
                value={q.question}
                onChange={(e) => updateQuestion(q.id, "question", e.target.value)}
                className="shadow-neumorphic-inset border-0 rounded-2xl font-medium"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {q.options.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === optIndex}
                      onChange={() => updateQuestion(q.id, "correctAnswer", optIndex)}
                      className="w-4 h-4 accent-success"
                    />
                    <Input
                      placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                      value={option}
                      onChange={(e) => updateOption(q.id, optIndex, e.target.value)}
                      className={`shadow-neumorphic-inset border-0 rounded-xl ${
                        q.correctAnswer === optIndex ? "ring-2 ring-success" : ""
                      }`}
                    />
                  </div>
                ))}
              </div>

              {questions.length >= 10 && (
                <div className="space-y-2">
                  <Label htmlFor={`hint-${q.id}`} className="text-sm">
                    Hint Text {questions.length >= 20 ? "(for Reveal Hint)" : ""}
                  </Label>
                  <Input
                    id={`hint-${q.id}`}
                    placeholder="Optional: Add a hint for this question"
                    value={q.hint || ""}
                    onChange={(e) => updateQuestion(q.id, "hint", e.target.value)}
                    className="shadow-neumorphic-inset border-0 rounded-xl"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor={`explanation-${q.id}`} className="text-sm">
                  Explanation (shown after quiz)
                </Label>
                <Textarea
                  id={`explanation-${q.id}`}
                  placeholder="Optional: Explain why this is the correct answer"
                  value={q.explanation || ""}
                  onChange={(e) => updateQuestion(q.id, "explanation", e.target.value)}
                  className="shadow-neumorphic-inset border-0 rounded-xl min-h-[60px]"
                />
              </div>
            </div>
          </Card>
        ))}

        <Button
          onClick={addQuestion}
          className="w-full mb-6 bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-2xl"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Question
        </Button>

        {!quizCode ? (
          <Button
            onClick={saveQuizToDatabase}
            size="lg"
            className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-2xl shadow-lg"
            disabled={
              !quizTitle ||
              questions.some((q) => !q.question || q.options.some((o) => !o)) ||
              isLoading
            }
          >
            {isLoading ? "Saving..." : "Generate Quiz Code"}
          </Button>
        ) : (
          <Card className="p-6 shadow-neumorphic gradient-card border-0 animate-scale-in">
            <div className="text-center space-y-4">
              <Trophy className="w-16 h-16 text-gold mx-auto animate-glow" />
              <h3 className="text-2xl font-bold">Quiz Ready!</h3>
              <div className="flex items-center justify-center gap-2">
                <code className="text-3xl font-bold text-primary bg-primary/10 px-6 py-3 rounded-2xl">
                  {quizCode}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyCode}
                  className="hover:bg-primary/10"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-muted-foreground">
                Share this code with participants
              </p>
              <Button
                onClick={startQuiz}
                size="lg"
                className="w-full bg-success hover:bg-success/90 text-white font-semibold rounded-2xl"
              >
                Start Quiz & View Leaderboard
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CreateQuiz;
