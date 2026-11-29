'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { NavBar } from '@/components/ui/tubelight-navbar';
import { LayoutGrid, HelpCircle, Mail, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Array<{ left: string; top: string; delay: number; duration: number }>>([]);
  const [activeSection, setActiveSection] = useState('Features');

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Parallax effect: background moves slower than content
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Custom easing for human-crafted feel
  const easeOut = [0.16, 1, 0.3, 1] as const;

  // Generate particle positions only on client side to avoid hydration errors
  useEffect(() => {
    const generatedParticles = [...Array(15)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: Math.random() * 5,
      duration: 3 + Math.random() * 2,
    }));
    setParticles(generatedParticles);
  }, []);

  // Track active section based on scroll position
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id === 'features') setActiveSection('Features');
            else if (id === 'how') setActiveSection('How It Works');
          }
        });
      },
      { threshold: 0.3 }
    );

    const sections = document.querySelectorAll('#features, #how');
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const navItems = [
    { name: 'Features', url: '#features', icon: LayoutGrid },
    { name: 'How It Works', url: '#how', icon: HelpCircle },
    { name: 'Contact Us', url: '/contact', icon: Mail }
  ];

  return (
    <div className="relative bg-[#faf9f6]">
      {/* Navigation - Tubelight Navbar */}
      <NavBar items={navItems} activeTab={activeSection} />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-[680px] overflow-hidden pt-28 pb-0"
        style={{
          background:
            'radial-gradient(circle at 12% 40%, rgba(255,255,255,0.75), transparent 24%), radial-gradient(circle at 88% 35%, rgba(232,225,255,0.7), transparent 25%), linear-gradient(135deg, #f5f7ff 0%, #ecebfb 55%, #f8f5ff 100%)',
        }}
      >
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easeOut }}
            className="mx-auto max-w-xl text-[clamp(2.25rem,4.2vw,3.35rem)] leading-[1.02] tracking-[-0.035em] text-[#17171c]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 500 }}
          >
            Watch real people
            <br />
            test your product
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.7, ease: easeOut }}
            className="mt-6 flex items-center justify-center gap-3"
          >
            <CTAButton primary href="/signup?role=owner">Start Testing</CTAButton>
            <CTAButton href="/signup?role=tester">Become a Tester</CTAButton>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 55 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.9, ease: easeOut }}
          className="absolute left-1/2 top-[360px] h-[270px] w-[860px] -translate-x-1/2"
        >
          <motion.div
            className="absolute left-[50px] top-[82px] z-10 h-[210px] w-[250px] -rotate-[12deg] rounded-[22px] border border-white/90 bg-white/95 px-7 py-8 shadow-[0_18px_45px_rgba(69,72,115,0.16)]"
            animate={{ y: [0, -6, 0], rotate: [-12, -10.5, -12] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Image
              src="/person.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover"
            />
            <p className="mt-8 font-serif text-[17px] leading-5 text-[#202129]">
              This checkout button is hard
              <br />
              to find on mobile
              <br />
              Sarah
            </p>
          </motion.div>

          <motion.div
            className="absolute left-[305px] top-[38px] z-20 h-[230px] w-[250px] rounded-[22px] border border-white/90 bg-white px-7 py-8 text-center shadow-[0_20px_55px_rgba(69,72,115,0.16)]"
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#edf0ff]">
              <div className="h-3 w-3 rounded-full bg-[#9baafb]" />
            </div>
            <p className="mt-10 font-serif text-[17px] leading-5 text-[#202129]">
              How do you finish
              <br />
              creating a project in
              <br />
              this dashboard?
            </p>
          </motion.div>

          <motion.div
            className="absolute right-[50px] top-[82px] z-10 h-[210px] w-[250px] rotate-[12deg] rounded-[22px] border border-white/90 bg-white/95 px-7 py-8 shadow-[0_18px_45px_rgba(69,72,115,0.16)]"
            animate={{ y: [0, -6, 0], rotate: [12, 10.5, 12] }}
            transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="ml-auto h-9 w-9 overflow-hidden rounded-full border-2 border-white">
              <Image
                src="/person.png"
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-8 font-serif text-[17px] leading-5 text-[#202129]">
              The task details are
              <br />
              easy to understand
              <br />
              and the flow feels clear
            </p>
          </motion.div>

          <motion.div
            className="absolute left-[28px] top-[14px] z-30 h-11 w-11 rounded-full border-[6px] border-white bg-[#9ca9ff] shadow-[0_8px_18px_rgba(90,95,180,0.18)]"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="absolute right-[-17px] top-[-8px] h-7 w-7 rounded-full bg-[#b7c2ff]" />
          </motion.div>

          <motion.div
            className="absolute left-[96px] top-[58px] z-30 h-12 w-12 rounded-full border-[5px] border-[#f7f3df] bg-[#ffdf73] shadow-[0_8px_18px_rgba(180,150,70,0.16)]"
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="absolute inset-[10px] rounded-full border-2 border-[#fff6bf]" />
          </motion.div>

          <motion.div
            className="absolute right-[68px] top-[22px] z-30 h-11 w-11 rounded-full border-[5px] border-white bg-[#c1d9ff] shadow-[0_8px_18px_rgba(90,95,180,0.16)]"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="absolute inset-[9px] rounded-full bg-[#f8fbff]" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section - Overlapping Cards Layout */}
      <section id="features" className="relative bg-gradient-to-br from-[#faf9f6] via-[#f4f5f7] to-[#faf9f6] py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-sm text-[#999] tracking-widest uppercase mb-3"
            >
              Why UserLens
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-4xl md:text-5xl font-light leading-tight text-[#0a0a0a] mb-4"
            >
              Built for teams who value real feedback
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-[#6a6a6a] text-lg max-w-2xl mx-auto"
            >
              Experience the power of authentic user testing with our comprehensive platform
            </motion.p>
          </div>

          {/* Overlapping Cards Container */}
          <motion.div
            className="flex flex-wrap justify-center items-end gap-4 md:gap-0 md:-space-x-12 lg:-space-x-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15,
                },
              },
            }}
          >
            <FeatureCard
              index={0}
              number="01"
              title="Verified Testers"
              description="Every tester is verified. No bots, just real humans."
              bgColor="bg-[#F9D4D5]"
            />
            <FeatureCard
              index={1}
              number="02"
              title="Fast Turnaround"
              description="Get submissions within 24 hours. Review at your pace."
              bgColor="bg-[#D1E5E6]"
            />
            <FeatureCard
              index={2}
              number="03"
              title="Escrow Payments"
              description="Funds held securely. Pay only after approval."
              bgColor="bg-[#EAE1DA]"
            />
            <FeatureCard
              index={3}
              number="04"
              title="Target Demographics"
              description="Filter by country, device, and experience level."
              bgColor="bg-[#FDEACC]"
            />
            <FeatureCard
              index={4}
              number="05"
              title="Structured Feedback"
              description="Define custom tasks. Get actionable answers."
              bgColor="bg-[#E8D4F2]"
            />
            <FeatureCard
              index={5}
              number="06"
              title="Fair Pricing"
              description="Transparent pricing. No hidden fees or surprises."
              bgColor="bg-[#D4E8D4]"
            />
          </motion.div>
        </div>
      </section>

      {/* Testimonial Section - dark contrast break */}
      <section className="relative bg-[#1a1a1a] py-24 text-white overflow-hidden">
        {/* Static gradient mesh background - optimized for performance */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-[#4B086D] to-[#6B28A0] rounded-full blur-3xl" />
          <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-[#ACC0FE] to-[#8CA0E0] rounded-full blur-3xl" />
        </div>

        {/* Removed floating particles for better performance */}
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="grid md:grid-cols-2 gap-12 items-center"
          >
            {/* Left side - Image with optimized animations */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative w-full aspect-[4/5] max-w-md mx-auto">
                {/* Static gradient border */}
                <div className="absolute -inset-1 bg-gradient-to-r from-[#4B086D] via-[#ACC0FE] to-[#4B086D] rounded-3xl opacity-75 blur-lg" />
                
                {/* Single shadow layer */}
                <div className="absolute -inset-2 bg-gradient-to-br from-[#4B086D]/20 to-[#ACC0FE]/20 rounded-3xl blur-lg" />
                
                {/* Image container - removed 3D effects */}
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src="/person.png"
                    alt="Happy UserLens tester"
                    fill
                    className="object-cover"
                    priority
                    quality={90}
                  />
                  
                  {/* Simple gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a]/50 via-transparent to-transparent" />
                </div>

                {/* Floating badge with simple animation */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
                  className="absolute -bottom-6 -right-6 bg-white text-gray-900 px-6 py-4 rounded-2xl shadow-2xl"
                  style={{ 
                    boxShadow: "0 20px 40px rgba(75, 8, 109, 0.3)"
                  }}
                >
                  {/* Static glow */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-[#4B086D] to-[#ACC0FE] rounded-2xl opacity-20 blur-md" />
                  
                  <div className="flex items-center gap-3 relative">
                    <div className="text-3xl">⭐</div>
                    <div>
                      <div className="text-2xl font-bold bg-gradient-to-r from-[#4B086D] to-[#6B28A0] bg-clip-text text-transparent">
                        4.9/5
                      </div>
                      <div className="text-xs text-gray-500">1,200+ reviews</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* Right side - Testimonial with glassmorphic card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            >
              {/* Glassmorphic card */}
              <div
                className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl"
                style={{
                  background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)"
                }}
              >
                <div className="space-y-6 relative">
                  {/* Enhanced quote icon */}
                  <div className="text-7xl bg-gradient-to-br from-[#ACC0FE] to-[#4B086D] bg-clip-text text-transparent opacity-70">
                    "
                  </div>
                  
                  <p className="text-3xl md:text-4xl font-light leading-snug">
                    UserLens helped us catch 12 critical UX issues before launch.
                    <span className="bg-gradient-to-r from-[#ACC0FE] to-[#8CA0E0] bg-clip-text text-transparent font-medium">
                      {" "}Best money we've ever spent.
                    </span>
                  </p>
                  
                  <div className="flex items-center gap-4 pt-6">
                    <motion.div
                      className="w-14 h-14 rounded-full bg-gradient-to-br from-[#4B086D] to-[#ACC0FE] p-0.5"
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      style={{ willChange: "transform" }}
                    >
                      <div className="w-full h-full rounded-full bg-[#1a1a1a] flex items-center justify-center text-2xl">
                        👩‍💻
                      </div>
                    </motion.div>
                    <div>
                      <div className="font-semibold text-lg">Talia Mendez</div>
                      <div className="text-sm text-gray-400">Product Designer</div>
                    </div>
                  </div>

                  {/* Trust indicators */}
                  <div className="flex items-center gap-6 pt-6 border-t border-white/10">
                    {[
                      { value: "2,847", label: "Active Testers" },
                      { value: "24h", label: "Avg Response" },
                      { value: "98%", label: "Satisfaction" },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 + i * 0.1, ease: "easeOut" }}
                        className="flex-1"
                      >
                        <div className="text-2xl font-bold bg-gradient-to-r from-[#ACC0FE] to-[#8CA0E0] bg-clip-text text-transparent">
                          {item.value}
                        </div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">
                          {item.label}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Process Section - Inspired horizontal steps design */}
      <section id="how" className="relative bg-gradient-to-br from-[#faf9f6] via-[#f5f3ff] to-[#faf9f6] py-24 overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#4B086D] opacity-10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#ACC0FE] opacity-20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-br from-[#4B086D]/5 to-[#ACC0FE]/5 rounded-full blur-2xl" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="text-sm uppercase tracking-wider text-[#4B086D] font-semibold mb-4">
              How It Works
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Three Simple Steps To Better UX
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Just follow these three quick & easy steps and you'll have actionable insights from real users
            </p>
          </motion.div>

          {/* Steps Grid */}
          <div className="grid md:grid-cols-3 gap-8 md:gap-6 mt-16">
            <ProcessStep
              number="1"
              stepLabel="Step 01"
              title="Create Your Test"
              description="Just type in your website address and we'll give you a small snippet of code to add to any or all of your webpages"
              delay={0.1}
            />
            <ProcessStep
              number="2"
              stepLabel="Step 02"
              title="Pay & Publish"
              description="Use a shortcode where you want your element to appear and we'll auto-magically show different versions until there is a clear winner"
              delay={0.2}
            />
            <ProcessStep
              number="3"
              stepLabel="Step 03"
              title="Review & Approve"
              description="Use a shortcode where you want your element to appear and we'll auto-magically show different versions until there is a clear winner"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* CTA Section - Black and white with curved wave layers */}
      <section className="relative py-24 md:py-32 overflow-hidden bg-gray-50">
        {/* Curved black wave layers */}
        <div className="absolute inset-0 overflow-hidden">
          <svg
            className="absolute top-0 right-0 w-full h-full"
            viewBox="0 0 1440 800"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <path
              d="M0 0C240 200 480 300 720 250C960 200 1200 100 1440 200V800H0V0Z"
              fill="rgba(0, 0, 0, 0.08)"
            />
            <path
              d="M0 100C240 250 480 350 720 300C960 250 1200 150 1440 250V800H0V100Z"
              fill="rgba(0, 0, 0, 0.05)"
            />
            <path
              d="M0 200C240 300 480 400 720 350C960 300 1200 200 1440 300V800H0V200Z"
              fill="rgba(0, 0, 0, 0.03)"
            />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: easeOut }}
          className="relative max-w-3xl mx-auto px-6 text-center z-10"
        >
          <h2 className="text-5xl md:text-6xl font-light leading-tight mb-6 text-black">
            Ready to see through
            <br />
            <span className="italic font-serif">their eyes?</span>
          </h2>
          <p className="text-lg text-[#4a4a4a] mb-8">
            Start your first test today. No credit card required.
          </p>
          <button className="group relative overflow-hidden inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-[#4B086D] text-white hover:bg-[#4B086D]/90 h-11 px-8">
            <span className="mr-8 transition-opacity duration-500 group-hover:opacity-0">
              Get Started for Free
            </span>
            <i className="absolute right-1 top-1 bottom-1 rounded-sm z-10 grid w-1/4 place-items-center transition-all duration-500 bg-white/15 group-hover:w-[calc(100%-0.5rem)] group-active:scale-95">
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </i>
          </button>
        </motion.div>
      </section>

      {/* Footer - Enhanced design */}
      <footer className="relative bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] border-t border-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand Section */}
            <div className="md:col-span-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-[#4B086D] to-[#ACC0FE] bg-clip-text text-transparent mb-4">
                UserLens
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-md">
                Get honest feedback from verified testers. Watch them navigate, hear their thoughts, and fix issues before launch.
              </p>
              {/* Social Media */}
              <div className="flex gap-4 mt-6">
                <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-[#4B086D] hover:text-white transition-all">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-[#4B086D] hover:text-white transition-all">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-[#4B086D] hover:text-white transition-all">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                    <path d="M12 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-3">
                <li>
                  <a href="#features" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/contact" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-white font-semibold mb-4">Legal</h3>
              <ul className="space-y-3">
                <li>
                  <a href="/privacy" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="/cookie-policy" className="text-gray-400 hover:text-[#ACC0FE] transition-colors text-sm">
                    Cookie Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-800">
            <div className="text-sm text-gray-400 text-center">
              © 2026 UserLens. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Interactive Testing Visualization Component
function TestingVisualization() {
  const [activeCursor, setActiveCursor] = useState(0);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCursor(prev => (prev + 1) % 3);
      setFeedbackVisible(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const cursors = [
    { id: 1, color: '#8b5cf6', x: 60, y: 40, name: 'Sarah' },
    { id: 2, color: '#ec4899', x: 45, y: 60, name: 'Mike' },
    { id: 3, color: '#3b82f6', x: 70, y: 75, name: 'Alex' },
  ];

  const feedbacks = [
    { text: "This button is confusing", emoji: "😕", x: 30, y: 35 },
    { text: "Love the colors!", emoji: "💜", x: 55, y: 25 },
    { text: "Easy to navigate", emoji: "👍", x: 40, y: 70 },
  ];

  return (
    <div className="relative w-full max-w-md aspect-square">
      {/* 3D Device Mockup */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Phone Frame */}
        <motion.div
          className="relative w-56 h-[450px] mx-auto bg-gray-900 rounded-[3rem] p-3 shadow-2xl"
          animate={{ rotateY: [-2, 2, -2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Screen */}
          <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden relative">
            {/* Mock UI Content */}
            <div className="absolute inset-0 p-6 space-y-4">
              <div className="h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg w-3/4" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-5/6" />
              </div>
              
              {/* Interactive Button */}
              <motion.div
                className="h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-medium shadow-lg"
                whileHover={{ scale: 1.05 }}
                animate={{ 
                  boxShadow: ['0 4px 14px rgba(139, 92, 246, 0.4)', '0 4px 20px rgba(236, 72, 153, 0.6)', '0 4px 14px rgba(139, 92, 246, 0.4)']
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Get Started
              </motion.div>

              <div className="grid grid-cols-2 gap-3 mt-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 bg-gray-100 rounded-lg" />
                ))}
              </div>
            </div>

            {/* Animated Cursors */}
            <AnimatePresence>
              {cursors.map((cursor, i) => (
                <motion.div
                  key={cursor.id}
                  className="absolute pointer-events-none z-20"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: activeCursor === i ? 1 : 0.3,
                    scale: activeCursor === i ? 1 : 0.8,
                    x: `${cursor.x}%`,
                    y: `${cursor.y}%`,
                  }}
                  transition={{ duration: 0.6 }}
                >
                  {/* Cursor SVG */}
                  <svg width="24" height="24" viewBox="0 0 24 24" fill={cursor.color}>
                    <path d="M5.5 3L20.5 20L13 17.5L9 23L7 21.5L11 15.5L5.5 3Z" />
                  </svg>
                  
                  {/* Cursor Label */}
                  <motion.div
                    className="absolute top-6 left-6 px-2 py-1 rounded bg-white shadow-lg text-xs font-medium whitespace-nowrap"
                    style={{ borderLeft: `3px solid ${cursor.color}` }}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: activeCursor === i ? 1 : 0, y: 0 }}
                  >
                    {cursor.name}
                  </motion.div>

                  {/* Click Ripple */}
                  {activeCursor === i && (
                    <motion.div
                      className="absolute w-8 h-8 rounded-full border-2"
                      style={{ borderColor: cursor.color }}
                      initial={{ scale: 0, opacity: 1 }}
                      animate={{ scale: 2, opacity: 0 }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                    />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Feedback Bubbles */}
            <AnimatePresence>
              {feedbackVisible && feedbacks.map((feedback, i) => (
                <motion.div
                  key={i}
                  className="absolute z-30 pointer-events-none"
                  style={{ left: `${feedback.x}%`, top: `${feedback.y}%` }}
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -10 }}
                  transition={{ delay: i * 0.2, duration: 0.4 }}
                >
                  <div className="bg-white rounded-2xl shadow-xl p-3 max-w-[140px] relative">
                    <div className="absolute -left-2 top-4 w-3 h-3 bg-white transform rotate-45" />
                    <div className="flex items-start gap-2">
                      <span className="text-xl flex-shrink-0">{feedback.emoji}</span>
                      <p className="text-xs text-gray-700 leading-tight">{feedback.text}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <motion.div
              className="absolute bottom-4 right-4 bg-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2 z-20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <span className="text-xs text-gray-600">Typing</span>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 bg-purple-500 rounded-full"
                    animate={{ y: [-2, 2, -2] }}
                    transition={{ duration: 0.6, delay: i * 0.1, repeat: Infinity }}
                  />
                ))}
              </div>
            </motion.div>

            {/* Heatmap Dots */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-red-500/50"
                style={{
                  left: `${30 + (i % 3) * 20}%`,
                  top: `${40 + Math.floor(i / 3) * 15}%`,
                }}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.3,
                  repeat: Infinity,
                }}
              />
            ))}
          </div>

          {/* Phone notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-3xl" />
        </motion.div>

        {/* Floating Reaction Emojis */}
        {['😍', '🎉', '✨', '👏'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl"
            style={{
              left: `${20 + i * 20}%`,
              top: `${10 + (i % 2) * 70}%`,
            }}
            animate={{
              y: [-10, 10, -10],
              rotate: [-5, 5, -5],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.2,
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

// Navigation link with underline expand
function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="relative text-[#4a4a4a] hover:text-[#1a1a1a] transition-colors group">
      {children}
      <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#1a1a1a] group-hover:w-full transition-all duration-300" />
    </a>
  );
}

// CTA Button with tactile hover (lift + shadow)
function CTAButton({
  children,
  primary,
  large,
  href,
}: {
  children: React.ReactNode;
  primary?: boolean;
  large?: boolean;
  href: string;
}) {
  return (
    <Link href={href} className="inline-flex">
      <motion.span
        whileHover={{ y: -2 }}
        whileTap={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`
        ${large ? 'px-10 py-4 text-lg' : 'px-8 py-3 text-base'}
        ${
          primary
            ? 'bg-[#1a1a1a] text-white hover:bg-[#2a2a2a]'
            : 'bg-white text-[#1a1a1a] border border-[#e0e0e0] hover:border-[#1a1a1a]'
        }
        transition-all duration-200
        shadow-sm hover:shadow-md
      `}
      >
        {children}
      </motion.span>
    </Link>
  );
}

// Stat card with number animation
function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div className="bg-white p-6 shadow-sm border border-[#e8e7e3]">
      <div className="text-4xl font-light text-[#1a1a1a] mb-1">{number}</div>
      <div className="text-sm text-[#6a6a6a] tracking-wide">{label}</div>
    </div>
  );
}

// Section header with staggered reveal
function SectionHeader({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-sm text-[#999] tracking-widest uppercase mb-3"
      >
        {subtitle}
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-4xl md:text-5xl font-light leading-tight text-[#0a0a0a]"
      >
        {title}
      </motion.h2>
    </div>
  );
}

// Feature card with overlapping layout inspired by team showcase
function FeatureCard({
  index,
  number,
  title,
  description,
  bgColor,
}: {
  index: number;
  number: string;
  title: string;
  description: string;
  bgColor: string;
}) {
  const cardVariants = {
    hidden: { y: 60, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      className="w-full max-w-[280px] md:max-w-[320px] lg:max-w-[200px]"
      variants={cardVariants}
      whileHover={{ 
        y: -20, 
        scale: 1.05, 
        zIndex: 50,
        transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
      }}
      style={{ zIndex: 6 - index }}
    >
      <div
        className={`relative pt-12 pb-8 px-6 rounded-t-[60%] h-[380px] md:h-[420px] lg:h-[400px] flex flex-col items-center text-center shadow-xl transition-shadow hover:shadow-2xl ${
          bgColor
        }`}
      >
        {/* Large number at top */}
        <motion.div
          className="text-7xl md:text-8xl font-bold mb-4"
          style={{
            WebkitTextStroke: '2px rgba(0,0,0,0.8)',
            WebkitTextFillColor: 'transparent',
            fontWeight: 900,
          }}
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.3 }}
        >
          {number}
        </motion.div>

        {/* Title and description at bottom */}
        <div className="mt-auto space-y-3">
          <h3 className="font-bold text-lg md:text-xl text-[#0a0a0a] tracking-tight">
            {title}
          </h3>
          <p className="text-sm md:text-base text-[#4a4a4a] leading-relaxed">
            {description}
          </p>
        </div>

        {/* Decorative dot pattern */}
        <div className="absolute top-4 right-4 w-12 h-12 opacity-10">
          <div className="grid grid-cols-3 gap-1">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 bg-black rounded-full" />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Process step with horizontal card design inspired by the image
function ProcessStep({
  number,
  stepLabel,
  title,
  description,
  delay,
}: {
  number: string;
  stepLabel: string;
  title: string;
  description: string;
  delay: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col items-center text-center group"
    >
      {/* Number with circular decoration */}
      <div className="relative mb-6">
        {/* White background circle */}
        <div className="absolute inset-0 w-40 h-40 bg-white rounded-full shadow-lg -translate-x-1/2 left-1/2 top-1/2 -translate-y-1/2" />
        
        {/* Partial colored circle (arc) */}
        <svg className="absolute w-44 h-44 -translate-x-1/2 left-1/2 top-1/2 -translate-y-1/2 -rotate-90" viewBox="0 0 180 180">
          <motion.circle
            cx="90"
            cy="90"
            r="85"
            fill="none"
            stroke={number === "1" ? "#ef4444" : number === "2" ? "#ef4444" : "#ef4444"}
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 0.7 } : {}}
            transition={{ duration: 1.5, delay: delay + 0.3, ease: "easeOut" }}
            style={{
              strokeDasharray: "534",
            }}
          />
        </svg>

        {/* Large number */}
        <div className="relative">
          <span className="text-[140px] font-bold leading-none" style={{
            WebkitTextStroke: '3px #1a1a1a',
            WebkitTextFillColor: 'transparent',
            fontWeight: 900,
          }}>
            {number}
          </span>
        </div>
      </div>

      {/* Title */}
      <motion.h3
        className="text-xl md:text-2xl font-bold text-[#ef4444] mb-3"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: delay + 0.8 }}
      >
        {title}
      </motion.h3>

      {/* Description */}
      <motion.p
        className="text-gray-600 leading-relaxed text-sm md:text-base max-w-xs mx-auto"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: delay + 1 }}
      >
        {description}
      </motion.p>

      {/* Hover effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-[#4B086D]/5 to-[#ACC0FE]/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity -z-10"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}
