"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Mail, MessageSquare, Clock, Send, CheckCircle2, 
  AlertCircle, ArrowRight, ExternalLink, HelpCircle 
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Reveal } from "@/components/common/reveal";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call (Backend integration will go here)
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 1500);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        
        {/* Header Section */}
        <section className="relative py-12 md:py-16 text-center">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--brand-soft-blue),transparent_70%)] opacity-50" />
          <div className="container-page max-w-3xl mx-auto">
            <Reveal>
              <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                We're here to help.
              </h1>
              <p className="text-lg text-muted-foreground">
                Whether you have a question about our tools, need technical support, or just want to give feedback, our team is ready to listen.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className="container-page max-w-6xl mx-auto py-8">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
            
            {/* Left Column: Contact Form (Takes 3/5 space) */}
            <Reveal className="lg:col-span-3">
              <div className="rounded-3xl border border-border bg-card p-6 md:p-10 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">Send us a message</h2>
                    <p className="text-sm text-muted-foreground">We usually respond within 24-48 hours.</p>
                  </div>
                </div>

                {isSuccess ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-100 text-teal-600 mb-6">
                      <CheckCircle2 className="h-10 w-10" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-2">Message Sent!</h3>
                    <p className="text-muted-foreground mb-6">Thank you for reaching out. We'll get back to you shortly.</p>
                    <button 
                      onClick={() => setIsSuccess(false)}
                      className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-foreground">Full Name</label>
                        <input 
                          type="text" required
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="John Doe"
                          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-foreground">Email Address</label>
                        <input 
                          type="email" required
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          placeholder="john@example.com"
                          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Subject</label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                      >
                        <option value="" disabled>Select a topic...</option>
                        <option value="support">Technical Support</option>
                        <option value="bug">Report a Bug</option>
                        <option value="feature">Feature Request</option>
                        <option value="billing">Billing / Premium</option>
                        <option value="enterprise">Enterprise Inquiry</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Message</label>
                      <textarea 
                        required rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        placeholder="Describe your issue or question in detail..."
                        className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-70"
                    >
                      {isSubmitting ? "Sending..." : <><Send className="h-4 w-4" /> Send Message</>}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>

            {/* Right Column: Direct Info & Emergency (Takes 2/5 space) */}
            <div className="lg:col-span-2 space-y-6">
              
              <Reveal delay={100}>
                <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
                  <h3 className="text-lg font-bold text-foreground mb-6">Other ways to reach us</h3>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-foreground">Email Support</h4>
                        <a href="mailto:support@docuory.com" className="text-sm text-primary hover:underline">support@docuory.com</a>
                        <p className="text-xs text-muted-foreground mt-1">For general inquiries and tool support.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-foreground">Response Time</h4>
                        <p className="text-sm text-muted-foreground">Usually within 24-48 hours (Mon-Fri).</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                        <HelpCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-foreground">Help Center</h4>
                        <Link href="/#faq" className="text-sm text-primary hover:underline">Browse our FAQs</Link>
                        <p className="text-xs text-muted-foreground mt-1">Find quick answers to common questions.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* 🔥 EMERGENCY / COTEARN TECH ESCALATION BOX */}
              <Reveal delay={200}>
                <div className="relative overflow-hidden rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-6 md:p-8 shadow-sm">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <AlertCircle className="h-24 w-24 text-orange-500" />
                  </div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 mb-4">
                      <AlertCircle className="h-3.5 w-3.5" /> Urgent / Enterprise
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Need immediate assistance?</h3>
                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                      If you are facing a critical issue, require custom development, or have an enterprise inquiry, please contact our parent company <strong>CodEarn Tech</strong> directly.
                    </p>
                    <Link 
                      href="https://codearntech.com/contact" 
                      target="_blank"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-gray-800 hover:-translate-y-0.5 shadow-md"
                    >
                      Contact CodEarn Tech <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </Reveal>

            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}