
"use client"
import Link from "next/link";
import { Shield,Lock,Image,EyeOff,MessageCircle } from "../../lib/lucid-icons";
import {useChat} from "../../context/context";
const Security = () => {
    const {isConnected} = useChat();
    return(
        <>
                {/* Security Section */}
                <section className="py-16 bg-dark-800/40">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center">
              <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="text-green-400 h-8 w-8" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">
                <span className="gradient-text bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600">Completely Secure</span> - We Don't See Your Messages
              </h2>
              
              <p className="text-gray-400 leading-relaxed mb-12">
                Your conversations are completely private. We use end-to-end encryption and don't store 
                any chat history. When you close a chat, everything is permanently deleted from our servers.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Security Feature 1 */}
                <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60 text-center">
                  <div className="pb-3">
                    <div className="w-12 h-12 mx-auto bg-green-500/20 rounded-lg flex items-center justify-center mb-3">
                      <Lock className="text-green-400 h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">End-to-End Encryption</h3>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">
                      Nobody can intercept or read your messages, not even us.
                    </p>
                  </div>
                </div>
                
                {/* Security Feature 2 */}
                <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60 text-center">
                  <div className="pb-3">
                    <div className="w-12 h-12 mx-auto bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
                      <Image className="text-blue-400 h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Auto-Delete Messages</h3>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">
                      Messages are automatically deleted when you end a chat.
                    </p>
                  </div>
                </div>
              
                {/* Security Feature 3 */}
                <div className="card-glass feature-card border border-gray-700 hover:border-primary-500/40 rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 bg-dark-800/60 text-center">
                  <div className="pb-3">
                    <div className="w-12 h-12 mx-auto bg-purple-500/20 rounded-lg flex items-center justify-center mb-3">
                      <EyeOff className="text-purple-400 h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Zero Data Collection</h3>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">
                      We don't track you or collect any personal data about you.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Connect Instantly Section */}
        <section className="py-16 bg-dark-900/50">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                Connect Instantly, Chat Freely
              </h2>
              <p className="text-gray-400 mb-8">
                Get TagTalk today and experience anonymous chatting without any hassle or sign-up. 
                Connect with people from anywhere and everywhere.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/chat"
                  className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all ${
                    isConnected
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-600 cursor-not-allowed text-gray-300'
                  }`}
                >
                  <MessageCircle className="mr-2 h-5 w-5" />
                  {isConnected ? 'Start Now' : 'Connecting...'}
                </Link>
                <Link href="/about" className="flex items-center gap-2 px-6 py-3 rounded-lg border border-gray-700 text-white hover:bg-gray-800 transition-all">
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>

        </>
    )
}

export default Security