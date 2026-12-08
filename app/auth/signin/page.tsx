"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, X } from "lucide-react";
import { hash } from "bcryptjs";

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // New state for the popup
  const [showPrivacy, setShowPrivacy] = useState(false);
  
  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Register fields
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false
      });
      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToPrivacy) {
      setError("You must agree to the Privacy Policy to create an account.");
      return;
    }
    if (regPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    
    try {
      const hashedPassword = await hash(regPassword, 10);
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: regEmail, password: hashedPassword })
      });
      if (response.ok) {
        setIsLogin(true);
        setEmail(regEmail);
        setError("Account created! Please sign in.");
      } else {
        const data = await response.json();
        setError(data.error || "Registration failed");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative">
      {/* PRIVACY POPUP (MODAL) */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b bg-stone-50">
              <h2 className="text-xl font-bold text-[#2d1810]">Privacy Policy</h2>
              <button onClick={() => setShowPrivacy(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-stone-600 space-y-4">
              <h3 className="font-bold text-stone-800 text-base">1. Introduction</h3>
              <p>Kuya Jun's Atchup Sabaw Eatery is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information.</p>
              
              <h3 className="font-bold text-stone-800 text-base">2. Information We Collect</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Name & Email:</strong> For account creation and order confirmations.</li>
                <li><strong>Phone & Address:</strong> For delivery coordination.</li>
                <li><strong>Order History:</strong> To track your purchases and preferences.</li>
              </ul>

              <h3 className="font-bold text-stone-800 text-base">3. Data Security</h3>
              <p>We implement appropriate security measures, including bcrypt password hashing and SSL encryption, to protect your personal data.</p>

              <h3 className="font-bold text-stone-800 text-base">4. Contact Us</h3>
              <p>If you have questions, contact us at febiemosura983@gmail.com or 0938 585 9744.</p>
            </div>
            <div className="p-4 border-t bg-stone-50 text-right">
              <button onClick={() => setShowPrivacy(false)} className="bg-[#2d1810] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#5c3a2e]">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Left Side (Image) */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2d1810]/90 to-[#2d1810]/50" />
        <div className="relative z-10 flex flex-col justify-end pb-24 px-16 text-white">
          <h1 className="text-6xl font-bold mb-4 leading-tight">
            Kuya Jun's<br/>
            <span className="text-[#c17817]">Atchup Sabaw</span>
          </h1>
          <p className="text-2xl leading-relaxed text-stone-200 font-light">
            Yung tipong pag-uwi mo galing trabaho,<br/>
            may mainit na pagkain na naghihintay sayo.
          </p>
          <div className="mt-12 flex items-center gap-3 text-stone-300">
            <div className="w-12 h-[1px] bg-[#c17817]"></div>
            <span className="text-sm uppercase tracking-widest">Available on FoodPanda & GrabFood</span>
          </div>
        </div>
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <h2 className="text-2xl font-bold text-[#2d1810]">Kuya Jun's Atchup Sabaw</h2>
          </div>

          {/* Toggle */}
          <div className="flex mb-8 bg-stone-100 rounded-lg p-1">
            <button
              onClick={() => { setIsLogin(true); setError(""); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                isLogin ? "bg-white text-[#2d1810] shadow" : "text-stone-500"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(""); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                !isLogin ? "bg-white text-[#2d1810] shadow" : "text-stone-500"
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="bg-white rounded-lg">
            {isLogin ? (
              <>
                <h2 className="text-xl font-semibold mb-4">Welcome back!</h2>
                <p className="text-stone-500 text-sm mb-6">Sign in to your account</p>

                {error && (
                  <div className={`p-3 rounded text-sm mb-4 border ${
                    error.includes("created") ? "bg-green-50 text-green-600 border-green-200" : "bg-red-50 text-red-600 border-red-200"
                  }`}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Enter your email" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Enter your password" required />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-[#2d1810] text-white py-3 rounded-lg font-semibold hover:bg-[#5c3a2e] transition disabled:opacity-50">
                    {loading ? "Please wait..." : "Sign In"}
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="flex-1 border-t border-stone-200"></div>
                  <span className="text-stone-400 text-sm">or</span>
                  <div className="flex-1 border-t border-stone-200"></div>
                </div>

                <button onClick={() => signIn("google", { callbackUrl: "/" })} className="w-full bg-white border border-stone-300 text-stone-700 py-2.5 rounded-lg font-medium hover:bg-stone-50 transition flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold mb-2">Create an account</h2>
                <p className="text-stone-500 text-sm mb-6">Join our growing family!</p>

                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded text-sm mb-4 border border-red-200">{error}</div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Enter your full name" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Enter your email" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Create a password" required minLength={6} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] focus:border-transparent" placeholder="Confirm your password" required />
                    </div>
                  </div>

                  <div className="flex items-start gap-3 mt-4">
                    <div className="flex items-center h-5">
                      <input
                        id="privacy"
                        type="checkbox"
                        checked={agreedToPrivacy}
                        onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                        className="w-4 h-4 border border-stone-300 rounded bg-stone-50 focus:ring-3 focus:ring-[#c17817] accent-[#c17817] cursor-pointer"
                        required
                      />
                    </div>
                    <label htmlFor="privacy" className="text-sm text-stone-600 leading-tight cursor-pointer">
                      I agree to the{" "}
                      {/* CHANGED: Now opens the popup instead of navigating */}
                      <button 
                        type="button"
                        onClick={() => setShowPrivacy(true)} 
                        className="text-[#c17817] hover:underline font-medium"
                      >
                        Privacy Policy
                      </button>{" "}
                      and consent to the collection and use of my data.
                    </label>
                  </div>

                  <button type="submit" disabled={loading} className="w-full bg-[#2d1810] text-white py-3 rounded-lg font-semibold hover:bg-[#5c3a2e] transition disabled:opacity-50 mt-2">
                    {loading ? "Please wait..." : "Create Account"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}