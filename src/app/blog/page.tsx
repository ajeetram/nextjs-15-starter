
import Layout from "@/components/Layout/Layout";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Blog of TagTalk",
};

const Blog = ()=>{
    return(
        <Layout >
            <section className="relative z-10 px-4 py-12 md:py-20 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 md:p-12 mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6">
              TagTalk Blog
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
              Insights, updates, and stories from the world of anonymous chat.
            </p>
          </div>
        </div>
      </section>

      {/* Blog Article */}
      <section className="relative z-10 px-4 py-16 md:py-20 md:px-8">
        <div className="max-w-4xl mx-auto">
          <article className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 md:p-12">
            {/* Article Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span className="text-purple-400 text-sm font-medium">Featured Article</span>
                <span className="text-white/50 text-sm">•</span>
                <span className="text-white/50 text-sm">December 2024</span>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                TagTalk: The Modern Alternative to Omegle
              </h2>
              <p className="text-xl text-white/80 leading-relaxed">
                Discover how TagTalk is revolutionizing anonymous chat with enhanced privacy, better matching, and a safer experience.
              </p>
            </div>

            {/* Article Content */}
            <div className="prose prose-lg prose-invert max-w-none">
              <p className="text-white/80 text-lg leading-relaxed mb-6">
                In the wake of Omegle's shutdown, millions of users worldwide found themselves searching for a new platform to connect with strangers. While Omegle pioneered the concept of anonymous chat, it had its fair share of challenges - from privacy concerns to inappropriate content. This is where TagTalk steps in, offering a modern, secure, and user-friendly alternative.
              </p>

              <h3 className="text-2xl font-bold text-white mb-4 mt-8">Why TagTalk is Different</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-700/50 rounded-xl p-6 border border-white/10">
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                    <div className="w-6 h-6 bg-green-400 rounded-full"></div>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Enhanced Privacy</h4>
                  <p className="text-white/70 text-sm">
                    Unlike Omegle, TagTalk doesn't store any chat history. Your conversations are completely private and deleted immediately when you end a chat.
                  </p>
                </div>
                
                <div className="bg-gray-700/50 rounded-xl p-6 border border-white/10">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-2xl">🎯</div>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Smart Matching</h4>
                  <p className="text-white/70 text-sm">
                    Connect with people who share your interests. Our intelligent matching system goes beyond random pairing to create meaningful connections.
                  </p>
                </div>
                
                <div className="bg-gray-700/50 rounded-xl p-6 border border-white/10">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-2xl">🛡️</div>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Better Safety</h4>
                  <p className="text-white/70 text-sm">
                    Advanced content filtering and moderation ensure a safer environment for all users, especially younger audiences.
                  </p>
                </div>
                
                <div className="bg-gray-700/50 rounded-xl p-6 border border-white/10">
                  <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-2xl">📱</div>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Modern Interface</h4>
                  <p className="text-white/70 text-sm">
                    Clean, intuitive design that works seamlessly across all devices. No more clunky interfaces or outdated technology.
                  </p>
                </div>
              </div>

              <h3 className="text-2xl font-bold text-white mb-4">Key Features That Set Us Apart</h3>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <strong className="text-white font-semibold">Interest-Based Matching:</strong>
                    <span className="text-white/80"> Connect with people who share your hobbies, passions, and interests.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <strong className="text-white font-semibold">Media Sharing:</strong>
                    <span className="text-white/80"> Share images, GIFs, and express yourself with rich media content.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <strong className="text-white font-semibold">Gender Filtering:</strong>
                    <span className="text-white/80"> Choose who you want to chat with based on your preferences.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <strong className="text-white font-semibold">No Registration Required:</strong>
                    <span className="text-white/80"> Start chatting instantly without creating accounts or sharing personal information.</span>
                  </div>
                </li>
              </ul>

              <h3 className="text-2xl font-bold text-white mb-4">The Future of Anonymous Chat</h3>
              
              <p className="text-white/80 text-lg leading-relaxed mb-6">
                TagTalk represents the evolution of anonymous chat platforms. We've taken the best aspects of what made Omegle popular - the thrill of meeting new people, the anonymity, the instant connection - and enhanced them with modern technology and better user experience.
              </p>

              <p className="text-white/80 text-lg leading-relaxed mb-8">
                Our commitment to privacy, safety, and meaningful connections makes TagTalk not just an alternative to Omegle, but a superior choice for anyone looking to connect with strangers in a secure, enjoyable environment.
              </p>

              {/* CTA Section */}
              <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-6 md:p-8 text-center">
                <h4 className="text-xl md:text-2xl font-bold text-white mb-4">Ready to Experience the Difference?</h4>
                <p className="text-white/80 mb-6">
                  Join thousands of users who have already discovered the TagTalk advantage.
                </p>
                <Link
                  href="/"
                  className={`inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl`}
                >
                  <div className="w-5 h-5">🚀</div>
                  Start Chatting Now
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
        </Layout>
    )
}
export default Blog;