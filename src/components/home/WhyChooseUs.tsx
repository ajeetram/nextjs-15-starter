
"use client"
import { Shield, Zap, Search, Image, Lock, UserPlus } from "../../lib/lucid-icons";
const WhyChooseUs = () => {
    return(
        <section id="features" className="relative z-10 px-4 py-20 md:py-32 lg:py-40 bg-gray-900">
          <div className="container mx-auto">
            <div className="text-center mb-16 md:mb-24 lg:mb-32">
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 md:mb-10 text-white">
                Why Choose <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">TagTalk</span>?
              </h2>
              <p className="text-xl md:text-2xl lg:text-3xl text-gray-400 max-w-2xl md:max-w-4xl mx-auto">
                Experience the most secure and user-friendly anonymous chat platform with cutting-edge features
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Feature 1: 100% Anonymous */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Shield className="text-green-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">100% Anonymous</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    No sign-ups or profiles needed. Complete privacy and anonymity guaranteed.
                  </p>
                </div>
              </div>

              {/* Feature 2: Instant Connection */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Zap className="text-blue-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Instant Connection</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Connect with anyone in seconds. No waiting or complex setup required.
                  </p>
                </div>
              </div>

              {/* Feature 3: Find Your Match */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Search className="text-purple-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Find Your Match</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Choose gender filters and topics that interest you to find your perfect match.
                  </p>
                </div>
              </div>

              {/* Feature 4: Rich Media Sharing */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Image className="text-pink-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Rich Media Sharing</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Share images, GIFs, and emojis to make your conversations more expressive and engaging.
                  </p>
                </div>
              </div>

              {/* Feature 5: No Ads / Spam */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Lock className="text-red-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">No Ads / Spam</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Enjoy a clean, ad-free experience. We prioritize user experience over advertising.
                  </p>
                </div>
              </div>

              {/* Feature 6: No Registration */}
              <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60">
                <div className="pb-3">
                  <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center mb-3">
                    <UserPlus className="text-orange-400 h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">No Registration</h3>
                </div>
                <div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    No sign-up, no personal information collection. Just start chatting instantly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

    )
}

export default WhyChooseUs