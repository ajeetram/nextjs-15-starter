
import Layout from "@/components/Layout/Layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support",
  description: "Support of TagTalk",
};

const Support = ()=>{
    return(
        <Layout >
            <section className="relative z-10 px-4 py-12 md:py-20 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 md:p-12 mb-12">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6">
                We're Here to Help
              </h1>
              <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
                Need assistance? Our support team is ready to help you with any questions or issues you may have.
              </p>
            </div>
          </div>
        </section>

            <section className="relative z-10 px-4 py-16 md:py-20 md:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
              {/* Discord Support Card */}
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm border border-blue-500/30 rounded-2xl p-8 md:p-10 hover:border-blue-400/50 transition-all hover:scale-105">
                <div className="text-center">
                  <div className="w-20 h-20 bg-blue-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <div className="text-4xl">🎮</div>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">Join Our Discord</h3>
                  <p className="text-white/80 text-lg mb-8 leading-relaxed">
                    Get real-time support and connect with our community on Discord.
                  </p>
                  <a 
                    href="https://discord.gg/tagtalk-support" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all hover:scale-105"
                  >
                    <div className="w-5 h-5">💬</div>
                    Join Discord Server
                  </a>
                </div>
              </div>

              {/* Email Support Card */}
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 md:p-10 hover:border-purple-400/50 transition-all hover:scale-105">
                <div className="text-center">
                  <div className="w-20 h-20 bg-purple-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <div className="text-4xl">✉️</div>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">Email Support</h3>
                  <p className="text-white/80 text-lg mb-8 leading-relaxed">
                    Prefer email? Reach out to our support team directly.
                  </p>
                  <a 
                    href="mailto:support@tagtalk.gg" 
                    className="inline-flex items-center gap-2 px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all hover:scale-105"
                  >
                    <div className="w-5 h-5">📧</div>
                    Email Us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Connect With Us Section */}
        <section className="relative z-10 px-4 py-16 md:py-20 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">Connect With Us</h2>
            <div className="flex justify-center gap-6 md:gap-8">
              <a 
                href="https://twitter.com/tagtalk_gg" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 md:w-16 md:h-16 bg-gray-800/50 border border-white/10 rounded-xl flex items-center justify-center hover:border-white/30 hover:bg-gray-700/50 transition-all hover:scale-110"
              >
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
              <a 
                href="https://instagram.com/tagtalk.gg" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 md:w-16 md:h-16 bg-gray-800/50 border border-white/10 rounded-xl flex items-center justify-center hover:border-white/30 hover:bg-gray-700/50 transition-all hover:scale-110"
              >
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.718-1.297c-.875.807-2.026 1.297-3.323 1.297s-2.448-.49-3.323-1.297c-.807-.875-1.297-2.026-1.297-3.323s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323z"/>
                </svg>
              </a>
              <a 
                href="https://linkedin.com/company/tagtalk-gg" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 md:w-16 md:h-16 bg-gray-800/50 border border-white/10 rounded-xl flex items-center justify-center hover:border-white/30 hover:bg-gray-700/50 transition-all hover:scale-110"
              >
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            </div>
          </div>
        </section>

        </Layout>
    )
}

export default Support