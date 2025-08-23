import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-image.jpg";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50">
      <div className="container mx-auto px-6 py-16">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left Content */}
          <div className="flex-1 max-w-2xl">
            <h1 className="text-6xl font-bold text-primary mb-8 animate-fade-in">
              SpeakGenie AI
            </h1>

            <div className="text-lg text-muted-foreground mt-36 mb-16 leading-relaxed space-y-4">
              <p>
                Transform your voice into intelligent conversations with our
                advanced AI voice assistant. Experience seamless audio
                interaction powered by cutting-edge speech recognition and
                natural language processing.
              </p>

              <p>
                Simply speak naturally and watch as SpeakGenie understands,
                processes, and responds with human-like intelligence. Perfect
                for productivity, creativity, and everyday tasks.
              </p>

              {/* <p>
                Join thousands of users who have revolutionized their digital
                interactions. Start your journey with SpeakGenie today and
                discover the future of voice-powered AI.
              </p> */}
            </div>

            <Button
              variant="hero"
              size="lg"
              onClick={() => navigate("/recorder")}
              className="text-xl px-12 py-6 rounded-2xl bg-gradient-to-br from-slate-900 via-purple-500 to-slate-900"
            >
              Get Started
            </Button>
          </div>

          {/* Right Image */}
          <div className="flex-1 max-w-lg mt-36">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-audio-primary to-audio-secondary rounded-3xl blur-xl opacity-20 animate-pulse-slow"></div>
              <img
                src={heroImage}
                alt="SpeakGenie AI Voice Visualization"
                className="relative z-10 w-full h-auto rounded-3xl shadow-2xl animate-float"
              />
            </div>
          </div>
        </div>

        {/* Floating decorative elements */}
        <div className="absolute top-20 left-10 w-16 h-16 bg-audio-primary/10 rounded-full blur-lg animate-float"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-audio-secondary/10 rounded-full blur-xl animate-float delay-1000"></div>
        <div className="absolute top-1/2 right-10 w-12 h-12 bg-audio-accent/10 rounded-full blur-md animate-float delay-500"></div>
      </div>
      <p className="text-center mt-16 text-muted-foreground">
        Developed by Miran
      </p>
    </div>
  );
};

export default Home;
