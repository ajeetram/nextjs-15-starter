"use client"
import Link from "next/link";
import {Camera, Search,Settings,Shield,Users,Star,CheckCheck} from "../../lib/lucid-icons"
import Layout from "@/components/Layout/Layout";
import type { Metadata } from "next";
import { useChat } from "@/context/context";

const metadata: Metadata = {
  title: "Features",
  description: "Features of TagTalk",
};

const Features = () => {
    const {isConnected} = useChat();
    return (
        <Layout>

      {/* Hero Section */}
      <section className="relative z-10 px-4 py-12 md:py-20 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            The best free site to chat with male and female strangers
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Many text chat apps offer various features for meeting random strangers or chatting without bots, 
            but not all of them are modern, secure and feature rich with diverse interesting people from around the globe.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-4 py-16 md:py-20 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            
            {/* Feature 1: Smart Search Filters */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <Search className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Smart Search Filters</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                Narrow your search for your stranger buddy based on gender filter and interest filter. 
                Find exactly who you're looking for with our advanced matching system.
              </p>
            </div>

            {/* Feature 2: Media Sharing */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Rich Media Sharing</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                Share images with rich GIF support from both Giphy and Tenor. 
                Express yourself with thousands of animated GIFs and reactions.
              </p>
            </div>

            {/* Feature 3: Read Receipts */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <CheckCheck className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Read Receipts</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                Know when your messages are delivered and read with our advanced read receipt feature. 
                Stay connected with real-time message status updates.
              </p>
            </div>

            {/* Feature 4: Complete Security */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Complete Security</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                Completely secure as we are stateless - we don't save or see your messages. 
                Your conversations are private and deleted immediately when you end a chat.
              </p>
            </div>

            {/* Feature 5: Free Gender Filter */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Free Gender Filter</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                Choose who you want to chat with using our free gender filter. 
                Connect with male, female, or anyone based on your preferences.
              </p>
            </div>

            {/* Feature 6: Feature Rich */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-6">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Feature Rich</h3>
              <p className="text-white/70 text-lg leading-relaxed">
                From sending photos, images, sharing GIFs and adding avatars, 
                we have it all. Experience the most comprehensive text chat platform available.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-4 py-16 md:py-20 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Experience These Features?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of users who have already discovered the TagTalk advantage. 
              Start chatting with strangers who share your interests today.
            </p>
            <Link
              href="/"
              className={`inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                isConnected
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl'
                  : 'bg-gray-600 cursor-not-allowed text-gray-300'
              }`}
            >
              <div className="w-5 h-5">🚀</div>
              {isConnected ? 'Start Chatting Now' : 'Connecting...'}
            </Link>
          </div>
        </div>
      </section>
        </Layout>
    )
}
export default Features
