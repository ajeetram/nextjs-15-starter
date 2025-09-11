
"use client"
import Link from "next/link";
import {MessageCircle} from "../../lib/lucid-icons";
import {useChat} from "../../context/context";

const HeroSection = () => {
    const {isConnected} = useChat();
    return (
        <section className="relative z-10 px-4 py-6 md:py-16 lg:py-24 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-4 md:gap-8 lg:gap-16 items-center">
            
            {/* Left Side - Content */}
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white mb-3 md:mb-6 lg:mb-8 leading-tight tracking-tight" style={{fontFamily: "'Poppins', 'Inter', system-ui, sans-serif"}}>
                Chat with Strangers,
                <br />
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Make friends!
                </span>
              </h1>
              
              <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-white/70 mb-4 md:mb-8 lg:mb-10 max-w-lg md:max-w-2xl leading-relaxed">
                Connect with random people worldwide through our secure, anonymous chat platform. 
              </p>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 md:gap-6 mb-3 md:mb-6 lg:mb-8">
                <Link 
                  href="/chat"
                  className={`flex items-center justify-center gap-2 md:gap-3 px-6 md:px-10 lg:px-12 py-3 md:py-5 lg:py-6 rounded-lg md:rounded-xl font-semibold text-sm md:text-lg lg:text-xl transition-all ${
                    isConnected
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105'
                      : 'bg-gray-600 cursor-not-allowed text-gray-300'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 md:w-6 md:h-6 lg:w-7 lg:h-7" />
                  {isConnected ? 'Start Chatting' : 'Connecting...'}
                </Link>
                <Link
                  href="/features"
                  className="flex items-center justify-center gap-2 md:gap-3 px-6 md:px-10 lg:px-12 py-3 md:py-5 lg:py-6 rounded-lg md:rounded-xl font-semibold text-sm md:text-lg lg:text-xl transition-all border-2 border-white/20 text-white hover:bg-white/10 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <div className="w-4 h-4 md:w-6 md:h-6 lg:w-7 lg:h-7 flex items-center justify-center text-sm md:text-lg lg:text-xl">
                    ✨
                  </div>
                  Learn More
                </Link>
              </div>
            </div>

            {/* Right Side - Text Chat Interface Mockup */}
            <div className="relative mt-4 lg:mt-0">
              {/* Main Chat Interface Mockup */}
              <div className="relative max-w-sm mx-auto lg:max-w-md xl:max-w-lg">
                {/* Chat Window */}
                <div className="relative bg-gray-800/50 backdrop-blur-sm rounded-xl md:rounded-2xl p-3 md:p-6 lg:p-8 border border-gray-700/50">
                  {/* Chat Header */}
                  <div className="flex items-center justify-between mb-3 md:mb-6 lg:mb-8 pb-2 md:pb-4 lg:pb-6 border-b border-gray-600/50">
                    <div className="flex items-center gap-2 md:gap-4 lg:gap-5">
                      <div className="w-6 h-6 md:w-10 md:h-10 lg:w-12 lg:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-sm md:text-xl lg:text-2xl">
                        🐱
                      </div>
                      <div>
                        <div className="text-white font-medium text-xs md:text-lg lg:text-xl">Anonymous Friend</div>
                        <div className="flex items-center gap-1 md:gap-2">
                          <div className="w-1.5 h-1.5 md:w-3 md:h-3 lg:w-4 lg:h-4 bg-green-500 rounded-full"></div>
                          <span className="text-green-400 text-xs md:text-base lg:text-lg">Online</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-purple-300 text-xs md:text-base lg:text-lg bg-purple-500/20 px-2 md:px-4 lg:px-6 py-1 md:py-2 lg:py-3 rounded-full hidden sm:block">
                      Music, Gaming
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="space-y-2 md:space-y-4 lg:space-y-6 mb-3 md:mb-6 lg:mb-8 h-32 sm:h-40 md:h-64 lg:h-80 xl:h-96 overflow-hidden">
                    {/* System message */}
                    <div className="text-center">
                      <div className="inline-block bg-gray-700/50 rounded-full px-2 md:px-4 lg:px-6 py-1 md:py-2 lg:py-3 text-xs md:text-base lg:text-lg text-gray-300">
                        Connected! Say hello! 👋
                      </div>
                    </div>

                    {/* Received message */}
                    <div className="flex items-start gap-1.5 md:gap-3 lg:gap-4">
                      <div className="w-5 h-5 md:w-8 md:h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-xs md:text-lg lg:text-xl">
                        🐱
                      </div>
                      <div className="bg-gray-700 rounded-xl md:rounded-2xl rounded-tl-sm px-2 md:px-4 lg:px-6 py-1.5 md:py-3 lg:py-4 max-w-[70%]">
                        <div className="text-white text-xs md:text-base lg:text-lg">Hey! I love music too! 🎵</div>
                        <div className="text-gray-400 text-xs md:text-sm lg:text-base mt-0.5 md:mt-2 lg:mt-3">2:30 PM</div>
                      </div>
                    </div>

                    {/* Image message */}
                    <div className="flex items-start gap-1.5 md:gap-2">
                      <div className="w-5 h-5 md:w-6 md:h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-xs md:text-sm">
                        🐱
                      </div>
                      <div className="max-w-[70%]">
                        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg p-1.5 md:p-2 border border-purple-500/30">
                          <div className="w-16 h-10 md:w-24 md:h-16 bg-gradient-to-br from-purple-600/40 to-pink-600/40 rounded flex items-center justify-center text-white text-xs">
                            🎸 Photo
                          </div>
                        </div>
                        <div className="text-gray-400 text-xs mt-0.5 md:mt-1 ml-1.5 md:ml-2">2:32 PM</div>
                      </div>
                    </div>

                    {/* Sent message */}
                    <div className="flex items-start gap-1.5 md:gap-2 justify-end">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl md:rounded-2xl rounded-tr-sm px-2 md:px-3 py-1.5 md:py-2 max-w-[70%]">
                        <div className="text-white text-xs md:text-sm">That's awesome! What genre? 🎶</div>
                        <div className="text-purple-100 text-xs mt-0.5 md:mt-1 flex items-center gap-1">
                          2:33 PM
                          <div className="flex gap-0.5">
                            <div className="w-2.5 h-2.5 md:w-3 md:h-3 text-purple-200 text-xs">✓✓</div>
                          </div>
                        </div>
                      </div>
                      <div className="w-5 h-5 md:w-6 md:h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xs md:text-sm">
                        �
                      </div>
                    </div>

                    {/* Typing indicator */}
                    <div className="flex items-start gap-1.5 md:gap-2">
                      <div className="w-5 h-5 md:w-6 md:h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-xs md:text-sm">
                        🐱
                      </div>
                      <div className="bg-gray-700 rounded-xl md:rounded-2xl rounded-tl-sm px-2 md:px-3 py-1.5 md:py-2">
                        <div className="flex gap-1">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chat Input */}
                  <div className="flex items-center gap-1.5 md:gap-3 lg:gap-4 bg-gray-700/50 rounded-lg md:rounded-xl p-1.5 md:p-3 lg:p-4">
                    <button className="p-1 md:p-3 lg:p-4 text-gray-400 hover:text-white transition-colors">
                      <span className="text-sm md:text-xl lg:text-2xl">😀</span>
                    </button>
                    <button className="p-1 md:p-3 lg:p-4 text-gray-400 hover:text-purple-400 transition-colors">
                      <div className="text-xs md:text-base lg:text-lg font-bold">GIF</div>
                    </button>
                    <button className="p-1 md:p-3 lg:p-4 text-gray-400 hover:text-blue-400 transition-colors">
                      <span className="text-sm md:text-xl lg:text-2xl">📷</span>
                    </button>
                    <div className="flex-1 bg-gray-600/50 rounded-md md:rounded-lg lg:rounded-xl px-2 md:px-4 lg:px-6 py-1.5 md:py-3 lg:py-4">
                      <div className="text-gray-400 text-xs md:text-base lg:text-lg">Type your message...</div>
                    </div>
                    <button className="p-1.5 md:p-3 lg:p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-md md:rounded-lg lg:rounded-xl text-white">
                      <div className="w-3 h-3 md:w-5 md:h-5 lg:w-6 lg:h-6 text-xs md:text-base lg:text-lg">➤</div>
                    </button>
                  </div>
                </div>

                {/* Floating elements - Hidden on small screens */}
                {/* Interest tags */}
                <div className="absolute -left-4 sm:-left-8 top-8 md:top-20 bg-purple-500/20 backdrop-blur-sm rounded-lg md:rounded-xl p-2 md:p-3 border border-purple-500/30 shadow-xl hidden sm:block">
                  <div className="text-white text-xs md:text-sm font-medium mb-1 md:mb-2">Your Interests</div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 md:gap-2">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-white text-xs">Music</span>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-pink-400 rounded-full"></div>
                      <span className="text-white text-xs">Gaming</span>
                    </div>
                  </div>
                </div>

                {/* Match notification */}
                <div className="absolute -right-4 sm:-right-12 top-16 md:top-32 bg-green-500/20 backdrop-blur-sm rounded-lg md:rounded-xl p-2 md:p-3 border border-green-500/30 shadow-xl hidden sm:block">
                  <div className="flex items-center gap-1 md:gap-2 mb-1">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-300 text-xs md:text-sm font-medium">Perfect Match!</span>
                  </div>
                  <div className="text-white text-xs">2 shared interests</div>
                </div>

                {/* Feature callout */}
                <div className="absolute -bottom-4 sm:-bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800/90 backdrop-blur-sm rounded-lg md:rounded-xl p-2 md:p-3 border border-gray-700/50 shadow-xl hidden sm:block">
                  <div className="text-center">
                    <div className="text-white text-xs md:text-sm font-medium mb-1">100% Anonymous</div>
                    <div className="text-gray-400 text-xs">No registration required</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
}
export default HeroSection