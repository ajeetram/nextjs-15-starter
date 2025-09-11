import { MessageCircle,Shield } from '../../lib/lucid-icons';

const FeatureSection = () => {
    return(
        <section className="relative z-10 px-4 py-12 md:py-20 lg:py-24 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 md:gap-12 lg:gap-16">
              {/* Feature 1 */}
              <div className="text-center group">
                <div className="w-12 h-12 md:w-20 md:h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-purple-500/20 to-purple-600/20 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-6 lg:mb-8 border border-purple-500/30 group-hover:scale-110 transition-transform">
                  <MessageCircle className="w-6 h-6 md:w-10 md:h-10 lg:w-12 lg:h-12 text-purple-400" />
                </div>
                <h3 className="text-lg md:text-2xl lg:text-3xl font-semibold text-white mb-2 md:mb-4">Instant Connections</h3>
                <p className="text-sm md:text-lg lg:text-xl text-white/60">Connect with random strangers from around the world in seconds. No waiting, no delays.</p>
              </div>

              {/* Feature 2 */}
              <div className="text-center group">
                <div className="w-12 h-12 md:w-20 md:h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-green-500/20 to-green-600/20 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-6 lg:mb-8 border border-green-500/30 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6 md:w-10 md:h-10 lg:w-12 lg:h-12 text-green-400" />
                </div>
                <h3 className="text-lg md:text-2xl lg:text-3xl font-semibold text-white mb-2 md:mb-4">100% Anonymous</h3>
                <p className="text-sm md:text-lg lg:text-xl text-white/60">Chat completely anonymously. No personal information required or stored.</p>
              </div>

              {/* Feature 3 */}
              <div className="text-center group">
                <div className="w-12 h-12 md:w-20 md:h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-blue-500/20 to-blue-600/20 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-6 lg:mb-8 border border-blue-500/30 group-hover:scale-110 transition-transform">
                  <div className="text-xl md:text-3xl lg:text-4xl">🎨</div>
                </div>
                <h3 className="text-lg md:text-2xl lg:text-3xl font-semibold text-white mb-2 md:mb-4">Rich Media</h3>
                <p className="text-sm md:text-lg lg:text-xl text-white/60">Share images, GIFs, and emojis to make your conversations more expressive and fun.</p>
              </div>
            </div>
          </div>
        </section>
    )
}

export default FeatureSection
